let MeshWarps: {[_: string]: MeshWarp} = {
	
	Saddled: {
		LayerGroups: {"PantLeft": "Mesh1", ThighLeft: "Mesh1", AnkleLeft: "Mesh1", // ThighLeft was ThighL
            OverLegsLeft: "Mesh1",
            SkirtOverKneelLeft: "MeshSkirt", LegbinderLeft: "MeshSkirt", SkirtKneelLeft: "MeshSkirt", //"Zero": "Zero", // 
            Skirt: "Mesh2", SkirtOver: "Mesh2", LegbinderRight: "Mesh2", BaggyShirtAndSkirt: "Mesh2"},//, "OverLegsLeft": "Mesh1"},
		filter_pose: ["Kneel", "KneelClosed"],
		intensityFunction: (C, MC, data) => {return 1;},
		pri_basic: 5,
		BasicMesh: {
            ThighL: KDMeshWarp_Saddled_ThighL,
            Mesh1: KDMeshWarp_Saddled_Mesh1,
            Mesh1_beforevinecng: KDMeshWarp_Saddled_Mesh1_beforevinecng,
            MeshSkirt_B: KDMeshWarp_Saddled_MeshSkirt_B,
            MeshSkirt_e: KDMeshWarp_Saddled_MeshSkirt_e,
            MeshSkirt: KDMeshWarp_Saddled_MeshSkirt,
            MeshSkirt_C: KDMeshWarp_Saddled_MeshSkirt_C,
            MeshSkirOld: KDMeshWarp_Saddled_MeshSkirOld,
            Mesh1Orig: KDMeshWarp_Saddled_Mesh1Orig,
            Mesh2: KDMeshWarp_Saddled_Mesh2,
            Mesh2_c: KDMeshWarp_Saddled_Mesh2_c,
            Mesh2_b: KDMeshWarp_Saddled_Mesh2_b,
            Mesh2Old: KDMeshWarp_Saddled_Mesh2Old, //Zero: KDTemplateZeroMesh,
		}
	},
    
	WideSpread: {
		LayerGroups: {"PantLeft": "Left", ThighLeft: "Left", AnkleLeft: "Left",
            OverLegsLeft: "Left",
            LegLinks: "Both",
            OverLegs: "Both",
            OverLegs2: "Both",
            OverLegs3: "Both",
            LegRightOver: "Right",
            PetsuitRight: "Right",
            PantRight: "Right",
        },
		filter_pose: ["Spread"],
		intensityFunction: (C, MC, data) => {return 1;},
		pri_basic: 5,
		BasicMesh: {
            Left: KDMeshWarp_WideSpread_Left,
            Right: KDMeshWarp_WideSpread_Right,
            Both: KDMeshWarp_WideSpread_Both,
            Zero: KDTemplateZeroMesh,
		}
	},

	HobbleSpread: {
		LayerGroups: {"PantLeft": "Left", ThighLeft: "Left", AnkleLeft: "Left",
            OverLegsLeft: "Left",
            LegLinks: "Both",
            OverLegs: "Both",
            OverLegs2: "Both",
            OverLegs3: "Both",
            LegRightOver: "Right",
            PetsuitRight: "Right",
            PantRight: "Right",
        },
		filter_pose: ["Spread"],
		intensityFunction: (C, MC, data) => {return 1;},
		pri_basic: 5,
		BasicMesh: {
            Left: KDMeshWarp_HobbleSpread_Left,
            Right: KDMeshWarp_HobbleSpread_Right,
            Both: KDMeshWarp_HobbleSpread_Both,
            Zero: KDTemplateZeroMesh,
		}
	},

   
	OneBarLegWarp: {
		LayerGroups: {"PantLeft": "Sweep", ThighLeft: "Sweep", AnkleLeft: "Sweep",
            OverLegsLeft: "Sweep",
            LegLinks: "Sweep",
            OverLegs: "Sweep",
            OverLegs2: "Sweep",
            OverLegs3: "Sweep",
            LegRightOver: "Sweep",
            PetsuitRight: "Sweep",
            PantRight: "Sweep",
        },
		filter_pose: ["Spread"],
		intensityFunction: (C, MC, data) => {return 1;},
		pri_basic: 4,
		BasicMesh: {
            Sweep: KDMeshWarp_OneBarLegWarp_Sweep,
            Zero: KDTemplateZeroMesh,
		}
	},
};


/**
 * Get the warp from the meshwarp array with the highest value of checkvar
 */
function ModelGetMaxMeshWarp(Poses: {[_: string]: boolean}, SG: string, CheckVar: string, FilterVar: string | null = null): string {
	let maxPose = "";
	for (let p of Object.keys(Poses)) {
		if (MeshWarps[p]?.LayerGroups[SG] && MeshWarps[p][CheckVar] != undefined
			&& (!MeshWarps[p].filter_pose || MeshWarps[p].filter_pose.some((pose) => {return Poses[pose];}))
			&& (!FilterVar || MeshWarps[p][FilterVar])
			&& (!maxPose || MeshWarps[p][CheckVar] > MeshWarps[maxPose][CheckVar])
		) {
			maxPose = p;
		}
	}
	return maxPose;
}
