## Describe

This is used to store game translation text. Select the corresponding `Text_KinkyDungeon_[lang].txt`, You can participate in the translation.

For more information, please refer to [CONTRIBUTING.md](/.github/CONTRIBUTING.md).


### Translation Format

- Lines starting with `-` indicate source text matching
- Lines starting with `::` indicate exact tag matching
- Lines in the format of `# - text` or `# :: key` are provided for convenient translation. You can simply remove the leading `# ` and write your translation on the next line.
- The **immediately following line** contains the translation (even if empty, though empty translations won't be used)

Non-matching lines are ignored.

**Example Format:**
```txt
- original_text1
Translated_text_1
:: key_1
Translated_key_1

- original_text2
value_2

:: key_3
Translated_3
```

### Second/Third Person Tokens and agreement brackets/verb forms

There are a couple of parameters that are references to an NPC or the player, depending on settings and which characters are. As a rule of thumb, 'Y' refers to the player, 'P' is for the subject, it is usually the player but can be the NPC in cases where something that normally applies to the player applies to an NPC, and 'E' refers to the 'enemy' or other NPC in a conversation/targeting situation.


**Subject references**

| Parameter | Current English | Use it for |
|---|---|---|
| `${PThey}` `${Pthey}` | she/they/it | subject |
| `${PThem}` `${Pthem}` | her/them/it | object |
| `${PTheir}` `${Ptheir}` | her/their/its | possessive |
| `${PTheyre}` `${Ptheyre}` | she's/they're/it's | First mention |
| `${PThem}self` `${Pthem}self` | herself/themself/itself | Reflexive |

**Enemy references**

| Parameter | Current English | Use it for |
|---|---|---|
| `${EThey}` `${Ethey}` | she/they/it | subject |
| `${EThem}` `${Ethem}` | her/them/it | object |
| `${ETheir}` `${Etheir}` | her/their/its | possessive |
| `${ETheyre}` `${Etheyre}` | she's/they're/it's | First mention |
| `${EThem}self` `${Ethem}self` | herself/themself/itself | Reflexive |

**Player references**

| Parameter | Current English | Use it for |
|---|---|---|
| `${You}` `${you}` -> You / you | First mention of player, subject |
| `${YouObj}` `${youObj}` -> You / you | First mention, object |
| `${Your}` `${your}` -> Your / your | First mention, possessive |
| `${Yours}` `${yours}`  -> Yours / yours | First mention, standalone possessive |
| `${Youre}` `${Youve}`  -> You're / You've | First mention |
| `${Yourself}` `${yourself}`  -> Yourself / yourself | Reflexive |
| `${YThey}` `${YThem}` `${YTheir}` `${YTheirs}` `${YTheyre}` `${YTheyve}` (and lowercase `${Ythey}`...)  -> you / your... | Later mentions of the player in the same sentence |

YThey... etc are for avoiding repetition, e.g. 'Ada swings her axe' instead of: 'Ada swings Ada's axe'

**Agreement brackets**

`[KEY:form0/form1]` picks one of the forms depending on `KEY`.
The value of `KEY` determines the index. True = 0, false = 1, so Ypl being true would pick the first, second if false.
No spaces after the colon.

| Key | Follows the subject | True when | Example |
|---|---|---|---|
| `Ypl` | `${You}` / `${you}` (first mention) | the first mention takes plural agreement. If it's a name it will be false | `${You} [Ypl:pull/pulls] the rope` -> You pull the rope/Ada pulls the rope |
| `YTpl` | `${YThey}` / `${Ythey}` (later mention) | T stands for 'they', the player's pronoun takes plural agreement (you, they, plural custom pronouns) | `as ${Ythey} [YTpl:try/tries] to escape` -> As they try to escape/As she tries to escape |
| `Ppl` | `${PThey}` / `${Pthey}` | the player's pronoun is plural | `${PThey} [Ppl:are/is] here` -> They are here/She is here |
| `Epl` | `${EThey}` / `${Ethey}` | the NPC's pronoun is plural | `${EThey} [Epl:smile/smiles]` -> They smile/She smiles|

`Ypl` and `YTpl` are separate because a name and a pronoun can disagree: "Ada groans as they try...".
For translations, use the translated form of the verbs within the brackets if your language distinguishes between plural forms of verbs.

TODO: Add gender for objects/verbs for languages with gendered nouns, e.g. Spanish

### Debugging mode for text

In Debug mode, you can see the text “Key”.

You can enable debug mode by entering the following code in the console

```typescript
TextProvider.instance.setDebugMode(true);

// Example show Text > "KEY_SAVE::save"
```


## Other

### For Chinese(中国语翻译)

可前往 [paratranz](https://paratranz.cn/projects/12190) 便捷参与KD汉化
