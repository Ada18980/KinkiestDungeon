import argparse
import asyncio
import csv
import json
import os
import paratranz_client

PROJECT_ID = 12190
FILE_ID_MAIN = 1638395   # Main file (non m_/l_ keys)
FILE_ID_ML = 3210791     # Split file for keys starting with m_ or l_

DEFAULT_INPUT_CSV = 'Screens/MiniGame/KinkyDungeon/Text_KinkyDungeon.csv'
DEFAULT_OUTPUT_CSV = 'Text_KinkyDungeon_Temp.csv'
DEFAULT_OUTPUT_CSV_ML = 'Text_KinkyDungeon_Temp_ml.csv'
DEFAULT_OUTPUT_TXT = 'Screens/MiniGame/KinkyDungeon/Text_KinkyDungeon_CN.txt'


def is_ml_key(key):
    """Whether a key belongs to the split m_/l_ CSV (starts with 'm_' or 'l_')."""
    return key.startswith('m_') or key.startswith('l_')


def build_paratranz_config():
    """Build ParaTranz API configuration from PARATRANZ_TOKEN."""
    token = os.environ.get('PARATRANZ_TOKEN')
    if not token:
        raise RuntimeError("PARATRANZ_TOKEN environment variable is not set.")
    configuration = paratranz_client.Configuration(host="https://paratranz.cn/api")
    configuration.api_key['Token'] = token
    return configuration


def process_csv(input_file, output_file=None, output_file_ml=None):
    """Split source CSV into main and m_/l_ buckets and return deduped->original key map."""
    key_counts = {}
    pre_processed_rows = []
    original_keys = []
    dedup_to_original = {}

    with open(input_file, 'r', newline='', encoding='utf-8') as infile:
        reader = csv.reader(infile)
        for row in reader:
            if not row:
                continue

            original_key = row[0]
            count = key_counts.get(original_key, 0) + 1
            key_counts[original_key] = count
            new_key = f"{original_key}_{count-1}" if count > 1 else original_key

            if new_key != original_key:
                dedup_to_original[new_key] = original_key

            pre_processed_rows.append([new_key] + row[1:])
            original_keys.append(original_key)

    if output_file and output_file_ml:
        main_rows = []
        ml_rows = []
        for row, original_key in zip(pre_processed_rows, original_keys):
            if len(row) != 2:
                continue
            bucket = ml_rows if is_ml_key(original_key) else main_rows
            bucket.append(row)

        with open(output_file, 'w', newline='', encoding='utf-8') as outfile:
            csv.writer(outfile).writerows(main_rows)
        with open(output_file_ml, 'w', newline='', encoding='utf-8') as outfile:
            csv.writer(outfile).writerows(ml_rows)

    print("Processed CSV successfully")
    return dedup_to_original


async def paratran_update(configuration, file_id, file_path):
    """Upload updated source CSV file to ParaTranz."""
    async with paratranz_client.ApiClient(configuration) as api_client:
        api_instance = paratranz_client.FilesApi(api_client)
        await api_instance.update_file(PROJECT_ID, file_id, file=file_path)
        print(f"Uploaded file {file_id} successfully.")


async def paratran_download_items(configuration, file_id, key_map=None):
    """Download translations for one ParaTranz file and return deduplicable entries."""
    async with paratranz_client.ApiClient(configuration) as api_client:
        api_instance = paratranz_client.FilesApi(api_client)
        data_raw = await api_instance.get_file_translation_with_http_info(PROJECT_ID, file_id)
        json_object = json.loads(data_raw.raw_data.decode('utf-8'))
        if not json_object:
            raise RuntimeError(f"Downloaded empty payload for file {file_id}.")

        json_object.sort(key=lambda x: x['id'])
        items = []

        for item in json_object:
            translation = item.get('translation') or ''
            original = item.get('original') or ''
            if original == translation:
                continue
            if translation.startswith(":: "):
                raw_key = item['key']
                real_key = key_map.get(raw_key, raw_key) if key_map else raw_key
                items.append((('tag', real_key), ':: ' + real_key, translation.removeprefix(":: ")))
            elif translation:
                items.append((('text', original.lstrip()), '- ' + original, translation))

        if not items:
            raise RuntimeError(f"No valid translation lines generated for file {file_id}.")

        print(f"Downloaded and processed translations for file {file_id} successfully ({len(items)} entries)")
        return items


async def paratran_pull(configuration, output_txt, key_map=None):
    """Pull translations from ParaTranz, deduplicate entries, and atomically overwrite output_txt."""
    output_content = [
        '#Go to https://paratranz.cn/projects/12190 to participate in KD localization',
        '#前往 https://paratranz.cn/projects/12190 参加KD汉化',
        '',
    ]
    main_items, ml_items = await asyncio.gather(
        paratran_download_items(configuration, FILE_ID_MAIN, key_map=key_map),
        paratran_download_items(configuration, FILE_ID_ML, key_map=key_map),
    )

    # Deduplicate both `- original` and `:: key` entries using last-wins semantics
    # matching Scripts/Text.ts Map.set behavior.
    deduped = {}
    for dedup_key, header_line, trans_line in (*main_items, *ml_items):
        deduped.pop(dedup_key, None)
        deduped[dedup_key] = (header_line, trans_line)

    for header_line, trans_line in deduped.values():
        output_content.append(header_line)
        output_content.append(trans_line)

    tmp_txt = f"{output_txt}.tmp"
    with open(tmp_txt, 'w', encoding='utf-8', newline='\n') as file:
        for line in output_content:
            file.write(line + '\n')
    os.replace(tmp_txt, output_txt)
    print(f"Pulled and wrote {len(deduped)} unique translations to {output_txt} successfully")


async def async_main(args):
    configuration = build_paratranz_config()
    try:
        if args.download_only:
            key_map = process_csv(args.input_csv)
        else:
            key_map = process_csv(args.input_csv, DEFAULT_OUTPUT_CSV, DEFAULT_OUTPUT_CSV_ML)
            await paratran_update(configuration, FILE_ID_MAIN, DEFAULT_OUTPUT_CSV)
            await paratran_update(configuration, FILE_ID_ML, DEFAULT_OUTPUT_CSV_ML)

        await paratran_pull(configuration, args.output, key_map=key_map)
    finally:
        for temp_path in (DEFAULT_OUTPUT_CSV, DEFAULT_OUTPUT_CSV_ML, f"{args.output}.tmp"):
            if os.path.exists(temp_path):
                os.remove(temp_path)


def main():
    parser = argparse.ArgumentParser(description='Sync source CSV to ParaTranz and pull CN translations.')
    parser.add_argument('--input-csv', default=DEFAULT_INPUT_CSV, help='Source CSV file path')
    parser.add_argument('--output', default=DEFAULT_OUTPUT_TXT, help='Target CN translation file path')
    parser.add_argument('--download-only', action='store_true', help='Skip uploading CSVs and only pull translations')
    args = parser.parse_args()

    asyncio.run(async_main(args))
    print('All operations completed.')


if __name__ == '__main__':
    main()