// ==================== Pokémon RNG Game Engine ====================

// --- Global Click SFX Listener ---
document.addEventListener('click', (e) => {
    // If a custom action sound was already played (menu_open, buy, etc.), skip
    if (e._sfxPlayed) return;
    if (typeof playSfx === 'function') {
        playSfx('select');
    }
});

// --- Game State ---
let totalRolls = 0;
let pokeCoins = 0; // 시작 포켓코인
let inventoryCapacity = 30;
const MAX_INVENTORY_CAPACITY = 920;
const INVENTORY_CAPACITY_STEP = 30;
const INVENTORY_CAPACITY_BASE_COST = 1000;
const INVENTORY_CAPACITY_COST_RATE = 1.25;
let autoDeleteEnabled = false;
let autoDeleteIncomeThreshold = 0;
let aShards = pokeCoins; // 하위 호환성 유지용 별칭
let isRolling = false;
let isAutoRollActive = false;
let hasShinyCharm = false; // 빛나는 부적 보유 여부
let forceNextShiny = false; // 치트: 다음 롤 확정 이로치 여부
let cheatKeyBuffer = []; // 's', 'h', 'i' 연속 입력 감지용 버퍼
let forcedNextPokemonSelection = null; // 지정한 포켓몬·폼·성별을 다음 뽑기에 한 번만 사용
let achievementProgress = {};
let claimedAchievementIds = new Set();
let achievementStats = { legendaryObtained: 0, mythicalObtained: 0, shinyObtained: 0, shinyLegendaryObtained: 0, shinyMythicalObtained: 0, gymPlacements: 0, lifetimeCoinsEarned: 0, gigantamaxCharizardUses: 0 };
let achievementFlags = new Set();
let activeAchievementCategory = 'pokedex';
let totalPlayTimeSeconds = 0;
let profileTitle = '';
let profilePokemonUids = [];
let activeProfileSlotIndex = null;
let profilePickerSortMode = 'newest';
let inventoryBatchDeleteMode = false;
let selectedInventoryDeleteUids = new Set();

const POKEMON_FORM_VARIANTS_BY_ID = new Map();
const POKEMON_FORM_VARIANT_BY_KEY = new Map();
for (const formVariant of POKEMON_FORM_VARIANTS) {
    POKEMON_FORM_VARIANT_BY_KEY.set(`${formVariant.pokemonId}:${formVariant.sprite}`, formVariant);
    if (!POKEMON_FORM_VARIANTS_BY_ID.has(formVariant.pokemonId)) {
        POKEMON_FORM_VARIANTS_BY_ID.set(formVariant.pokemonId, []);
    }
    POKEMON_FORM_VARIANTS_BY_ID.get(formVariant.pokemonId).push(formVariant);
}

const FORM_SUFFIX_LABELS = {
    autumn: '가을 모습', spring: '봄 모습', summer: '여름 모습', winter: '겨울 모습',
    east: '동쪽 바다', west: '서쪽 바다', overcast: '흐린 모습', sunshine: '맑은 모습',
    plant: '초목도롱폼', sandy: '모래도롱폼', trash: '슈레도롱폼',
    incarnate: '화신폼', therian: '영물폼', altered: '어나더폼', origin: '오리진폼',
    land: '랜드폼', sky: '스카이폼', aria: '보이스폼', pirouette: '스텝폼',
    black: '블랙폼', white: '화이트폼', zen: '달마모드', school: '군집폼',
    dusk: '황혼폼', midnight: '한밤중폼', blade: '블레이드폼', complete: '퍼펙트폼',
    unbound: '해방폼', partner: '파트너폼', red: '빨간색', blue: '파란색',
    orange: '주황색', yellow: '노란색', white: '하얀색', green: '초록색', indigo: '남색', violet: '보라색',
    f: '암컷', m: '수컷',
    'blue-striped': '청색 줄무늬', 'red-striped': '적색 줄무늬', 'rapid-strike': '연격의 모습',
    'dawn-wings': '새벽의 날개', 'dusk-mane': '황혼의 갈기', '10': '10%폼',
    'apex-build': '무적의 모습', 'ultimate-mode': '궁극 모드'
};

function getPokemonFormVariant(pokemonId, sprite) {
    return sprite ? (POKEMON_FORM_VARIANT_BY_KEY.get(`${pokemonId}:${sprite}`) || null) : null;
}

function getPokemonFormName(pokemon, formVariant) {
    if (!formVariant) return null;
    let label = formVariant.label;
    if (!label) {
        if (formVariant.group === 'alola') label = '알로라폼';
        else if (formVariant.group === 'galar') label = '가라르폼';
        else if (formVariant.group === 'hisui') label = '히스이폼';
        else {
            const suffix = formVariant.sprite.replace(/^\d+-/, '');
            label = FORM_SUFFIX_LABELS[suffix] || suffix.replaceAll('-', ' ');
            if ([669, 670, 671].includes(pokemon.id) && ['red', 'blue', 'orange', 'white', 'yellow'].includes(suffix)) {
                const flowerColors = { red: '빨간 꽃', blue: '파란 꽃', orange: '주황 꽃', white: '하얀 꽃', yellow: '노란 꽃' };
                label = flowerColors[suffix];
            }
        }
    }
    return `${pokemon.name}(${label})`;
}

// Storage & Collections
let inventory = []; // 잡은 포켓몬 인스턴스 배열 [{ uid, id, name, ball, type, tier, isShiny, gender, income, isWorking }]
let pokedexDiscovered = new Set(); // 도감에 등록된 포켓몬 ID (Set)
let workspaceSlots = Array(5).fill(null); // 작업실 5칸 슬롯
let labGigantamax = null;
let selectedDaispPokemonUid = null;
let researchPreviewInterval = null;
let researchPreviewGeneration = 0;
let activeWorkspaceSlotIndex = null;
let activeInventoryUid = null;
const pokemonFormRollCycles = new Map();
const unlockedPokemonForms = new Map();
const LIMITED_FORM_POKEMON_IDS = new Set([493, 773]);
const PARADOX_POKEMON_IDS = new Set([
    984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995,
    1005, 1006, 1009, 1010, 1020, 1021, 1022, 1023
]);
const HIGH_INCOME_PARADOX_IDS = new Set([1009, 1010, 1020, 1021, 1022, 1023]);
let inventorySortMode = 'newest';
let gymSortMode = 'newest';

// DOM Elements
const rollBtn = document.getElementById('roll-button');
const autoRollToggle = document.getElementById('auto-roll-toggle');
const totalRollsDisplay = document.getElementById('total-rolls-value');
const pokeCoinsDisplay = document.getElementById('poke-coins-value') || document.getElementById('a-shards-value');
const aShardsDisplay = pokeCoinsDisplay; // 별칭 지원

// Main Stage Elements
const ballStage = document.getElementById('ball-stage');
const ballImg = document.getElementById('ball-img');
const pokemonReveal = document.getElementById('pokemon-reveal');
const pokemonCanvas = document.getElementById('pokemon-canvas');
const pokemonSprite = document.getElementById('pokemon-sprite');
const shinyBadge = document.getElementById('shiny-badge');
const shinyFlashOverlay = document.getElementById('shiny-flash-overlay');
const shinyParticlesContainer = document.getElementById('shiny-particles-container');
const shinyCheatIndicator = document.getElementById('shiny-cheat-indicator');

// Tier Special Cinematic DOM Elements
const tierCinematicOverlay = document.getElementById('tier-cinematic-overlay');
const tierParticlesContainer = document.getElementById('tier-particles-container');
const tierAnnouncementBanner = document.getElementById('tier-announcement-banner');
const tierAnnounceTag = document.getElementById('tier-announce-tag');
const tierAnnounceTitle = document.getElementById('tier-announce-title');

let animInterval = null; // Canvas frame animation interval
let animGeneration = 0;  // Race condition guard: increments on each new animation request
const pokemonAnimationStateByCanvas = new WeakMap();

const resultBall = document.getElementById('result-ball');
const resultType = document.getElementById('result-type');
const resultTier = document.getElementById('result-tier');
const resultPokemon = document.getElementById('result-pokemon');
const resultGender = document.getElementById('result-gender');
const rollSlotsContainer = document.getElementById('roll-slots-container');

// Overlay Panels
const inventoryBtn = document.getElementById('inventory-btn');
const collectionBtn = document.getElementById('collection-btn');
const workspaceBtn = document.getElementById('workspace-btn');
const researchBtn = document.getElementById('research-btn');
const settingsBtn = document.getElementById('settings-btn');
const achievementsBtn = document.getElementById('achievements-btn');

const inventoryPanel = document.getElementById('inventory-panel');
const collectionPanel = document.getElementById('collection-panel');
const workspacePanel = document.getElementById('workspace-panel');
const researchPanel = document.getElementById('research-panel');
const settingsPanel = document.getElementById('settings-panel');
const achievementsPanel = document.getElementById('achievements-panel');
const workspaceSelectModal = document.getElementById('workspace-select-modal');
const inventoryDetailModal = document.getElementById('inventory-detail-modal');

const inventoryGrid = document.getElementById('inventory-grid');
const pokedexGrid = document.getElementById('pokedex-grid');
const wsSelectGrid = document.getElementById('ws-select-grid');
const inventorySortSelect = document.getElementById('inventory-sort-select');
const gymSortSelect = document.getElementById('gym-sort-select');
const inventoryCapacityLabel = document.getElementById('inventory-capacity-label');
const inventoryCapacityUpgradeBtn = document.getElementById('inventory-capacity-upgrade');
const inventoryBulkDeleteToggle = document.getElementById('inventory-bulk-delete-toggle');
const inventoryBulkDeleteActions = document.getElementById('inventory-bulk-delete-actions');
const inventoryBulkDeleteCount = document.getElementById('inventory-bulk-delete-count');
const inventoryBulkDeleteConfirm = document.getElementById('inventory-bulk-delete-confirm');
const inventoryBulkDeleteCancel = document.getElementById('inventory-bulk-delete-cancel');
const autoDeleteEnabledInput = document.getElementById('auto-delete-enabled');
const autoDeleteThresholdInput = document.getElementById('auto-delete-threshold');
const rollStorageStatus = document.getElementById('roll-storage-status');

const pokedexTypeFilter = document.getElementById('pokedex-type-filter');
const pokedexTierFilter = document.getElementById('pokedex-tier-filter');
const pokedexGenFilter = document.getElementById('pokedex-gen-filter');
const pokedexDiscoveredEl = document.getElementById('pokedex-discovered');
const pokedexTotalEl = document.getElementById('pokedex-total');

const workspaceIncomeVal = document.getElementById('workspace-income-val');
const workspaceWorkersVal = document.getElementById('workspace-workers-val');

// Detail Modal Elements
const invDetailCanvas = document.getElementById('inv-detail-canvas');
const invDetailSprite = document.getElementById('inv-detail-sprite');
const invDetailName = document.getElementById('inv-detail-name');
const invDetailType = document.getElementById('inv-detail-type');
const invDetailTier = document.getElementById('inv-detail-tier');
const invDetailGender = document.getElementById('inv-detail-gender');
const invReleaseBtn = document.getElementById('inv-release-btn');
const invCancelBtn = document.getElementById('inv-cancel-btn');
const forcedPokemonModal = document.getElementById('forced-pokemon-modal');
const forcedPokemonForm = document.getElementById('forced-pokemon-form');
const forcedPokemonIdInput = document.getElementById('forced-pokemon-id');
const forcedPokemonGenderSelect = document.getElementById('forced-pokemon-gender');
const forcedPokemonFormSelect = document.getElementById('forced-pokemon-form-select');
const forcedPokemonStatus = document.getElementById('forced-pokemon-status');
const claimAllAchievementsBtn = document.getElementById('claim-all-achievements-btn');
const achievementClaimStatus = document.getElementById('achievement-claim-status');
const claimReadyAchievementsBtn = document.getElementById('claim-ready-achievements-btn');
const claimReadyAchievementsStatus = document.getElementById('claim-ready-achievements-status');

let detailAnimInterval = null; // Detail modal canvas animation interval

// Arena System DOM Elements
const areaDisplayBtn = document.getElementById('area-display-btn');
const currentAreaNameEl = document.getElementById('current-area-name');
const areaTimerValEl = document.getElementById('area-timer-value');
const arenaBgLayer = document.getElementById('arena-bg-layer');
const arenaPlatformCanvas = document.getElementById('arena-platform-canvas');
const arenaPlatformBase = document.getElementById('arena-platform-base');
const arenaPlatformDecor1 = document.getElementById('arena-platform-decor-1');
const arenaPlatformDecor2 = document.getElementById('arena-platform-decor-2');
const arenaPlatformDecorCanvas = document.getElementById('arena-platform-decor-canvas');
const arenaPlatformDecor3 = document.getElementById('arena-platform-decor-3');

// --- Helper Functions ---

function getBaseFileName(pokemonId) {
    if (typeof POKEMON_FILE_MAP !== 'undefined' && POKEMON_FILE_MAP[pokemonId]) {
        return POKEMON_FILE_MAP[pokemonId];
    }
    return String(pokemonId);
}

// 1. Get Sprite URL (Guaranteed file existence matching)
function getPokemonSpriteUrl(pokemon, isShiny, gender) {
    const fname = getBaseFileName(pokemon.id);

    if (isShiny) {
        if (typeof EXISTING_SHINY !== 'undefined' && (EXISTING_SHINY.has(fname) || EXISTING_SHINY.has(String(pokemon.id)))) {
            const actualFname = EXISTING_SHINY.has(fname) ? fname : String(pokemon.id);
            return `asset/pokemon/shiny/${actualFname}.png`;
        }
    }
    if (gender === "female") {
        if (typeof EXISTING_FEMALE !== 'undefined' && (EXISTING_FEMALE.has(fname) || EXISTING_FEMALE.has(String(pokemon.id)))) {
            const actualFname = EXISTING_FEMALE.has(fname) ? fname : String(pokemon.id);
            return `asset/pokemon/female/${actualFname}.png`;
        }
    }
    return `asset/pokemon/${fname}.png`;
}

// A Mega form's name belongs to the owned instance, never the Pokédex record.
function getInventoryPokemonName(item) {
    return item.researchName || item.megaName || item.formName || item.pokemon.name;
}

const POKEMON_TYPE_SPRITE_KEY_BY_NAME = {
    '노말': 'normal', '불꽃': 'fire', '물': 'water', '풀': 'grass', '전기': 'electric',
    '얼음': 'ice', '격투': 'fighting', '독': 'poison', '땅': 'ground', '비행': 'flying',
    '에스퍼': 'psychic', '벌레': 'bug', '바위': 'rock', '고스트': 'ghost',
    '드래곤': 'dragon', '악': 'dark', '강철': 'steel', '페어리': 'fairy'
};

const POKEMON_FORM_TYPES_BY_SPRITE = {
    '2019': ['악', '노말'], '2020': ['악', '노말'], '2026': ['전기', '에스퍼'],
    '2027': ['얼음', '강철'], '2028': ['얼음', '강철'], '2037': ['얼음'],
    '2038': ['얼음', '페어리'], '2050': ['땅', '강철'], '2051': ['땅', '강철'],
    '2052': ['악'], '2053': ['악'], '2074': ['바위', '전기'], '2075': ['바위', '전기'],
    '2076': ['바위', '전기'], '2088': ['독', '악'], '2089': ['독', '악'],
    '2103': ['풀', '드래곤'], '2105': ['불꽃', '고스트'],
    '351-rainy': ['물'], '351-snowy': ['얼음'], '351-sunny': ['불꽃'],
    '4052': ['강철'], '4077': ['에스퍼'], '4078': ['에스퍼', '페어리'],
    '4079': ['에스퍼'], '4080': ['독', '에스퍼'], '4083': ['격투'],
    '4110': ['독', '페어리'], '4122': ['얼음', '에스퍼'], '4144': ['에스퍼', '비행'],
    '4145': ['격투', '비행'], '4146': ['악', '비행'], '4199': ['독', '에스퍼'],
    '4222': ['고스트'], '4263': ['악', '노말'], '4264': ['악', '노말'],
    '4554': ['얼음'], '4555': ['얼음'], '4555-zen': ['얼음', '불꽃'],
    '4562': ['땅', '고스트'], '4618': ['땅', '강철'],
    '6058': ['불꽃', '바위'], '6059': ['불꽃', '바위'], '6100': ['전기', '풀'],
    '6101': ['전기', '풀'], '6157': ['불꽃', '고스트'], '6211': ['악', '독'],
    '6215': ['격투', '독'], '6503': ['물', '악'], '6549': ['풀', '격투'],
    '6550': ['물'], '6570': ['노말', '고스트'], '6571': ['노말', '고스트'],
    '6628': ['에스퍼', '비행'], '6705': ['강철', '드래곤'], '6706': ['강철', '드래곤'],
    '6713': ['얼음', '바위'], '6724': ['풀', '격투'],
    '479-fan': ['전기', '비행'], '479-frost': ['전기', '얼음'],
    '479-heat': ['전기', '불꽃'], '479-mow': ['전기', '풀'], '479-wash': ['전기', '물'],
    '492-sky': ['풀', '비행'], '493-bug': ['벌레'], '493-dark': ['악'],
    '493-dragon': ['드래곤'], '493-electric': ['전기'], '493-fairy': ['페어리'],
    '493-fighting': ['격투'], '493-fire': ['불꽃'], '493-flying': ['비행'],
    '493-ghost': ['고스트'], '493-grass': ['풀'], '493-ground': ['땅'],
    '493-ice': ['얼음'], '493-normal': ['노말'], '493-poison': ['독'],
    '493-psychic': ['에스퍼'], '493-rock': ['바위'], '493-steel': ['강철'],
    '493-water': ['물'], '555-zen': ['불꽃', '에스퍼'],
    '648-pirouette': ['노말', '격투'], '720-unbound': ['에스퍼', '악'],
    '741-pau': ['불꽃', '비행'], '741-pompom': ['전기', '비행'],
    '741-sensu': ['고스트', '비행'], '773-bug': ['벌레'], '773-dark': ['악'],
    '773-dragon': ['드래곤'], '773-electric': ['전기'], '773-fairy': ['페어리'],
    '773-fighting': ['격투'], '773-fire': ['불꽃'], '773-flying': ['비행'],
    '773-ghost': ['고스트'], '773-grass': ['풀'], '773-ground': ['땅'],
    '773-ice': ['얼음'], '773-poison': ['독'], '773-psychic': ['에스퍼'],
    '773-rock': ['바위'], '773-steel': ['강철'], '773-water': ['물'],
    '800-dawn-wings': ['에스퍼', '고스트'], '800-dusk-mane': ['에스퍼', '강철'],
    '800-ultra': ['에스퍼', '드래곤'], '888-crowned': ['페어리', '강철'],
    '888-behemoth-blade': ['페어리', '강철'], '889-crowned': ['격투', '강철'],
    '889-behemoth-bash': ['격투', '강철'], '892-rapid-strike': ['물', '격투'],
    '898-ice': ['에스퍼', '얼음'], '898-shadow': ['에스퍼', '고스트']
};

function getPokemonTypesForRoll(pokemon, formSprite) {
    return [...(POKEMON_FORM_TYPES_BY_SPRITE[formSprite] || pokemon.types)];
}

function renderPokemonTypeIcons(container, types) {
    if (!container) return;
    container.replaceChildren();
    container.className = 'info-value type-result-icons';
    if (!Array.isArray(types) || types.length === 0) {
        container.textContent = '—';
        return;
    }

    types.forEach(type => {
        const key = POKEMON_TYPE_SPRITE_KEY_BY_NAME[type];
        const frame = key && POKEMON_TYPE_ATLAS[key];
        if (!frame) {
            const label = document.createElement('span');
            label.textContent = type;
            container.appendChild(label);
            return;
        }

        const icon = document.createElement('span');
        icon.className = 'pokemon-type-sprite';
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', type);
        icon.title = type;
        const scale = 2;
        icon.style.width = `${frame.width * scale}px`;
        icon.style.height = `${frame.height * scale}px`;
        icon.style.backgroundImage = "url('asset/types_ko.png')";
        icon.style.backgroundSize = '64px 560px';
        icon.style.backgroundPosition = `-${frame.x * scale}px -${frame.y * scale}px`;
        container.appendChild(icon);
    });
}

function getIncomeWithShinyBonus(baseIncome, isShiny) {
    const income = Number(baseIncome) || 1;
    return isShiny ? Math.pow(income, 2) : income;
}

const pokemonEvolutionDepthById = new Map();
const pokemonEvolutionRootById = new Map();
const pokemonEvolutionMaxDepthByRoot = new Map();

function getPokemonEvolutionDepth(pokemonId) {
    if (pokemonEvolutionDepthById.has(pokemonId)) return pokemonEvolutionDepthById.get(pokemonId);
    const parentId = POKEMON_EVOLUTION_PARENT_BY_ID[pokemonId] || 0;
    const depth = parentId ? getPokemonEvolutionDepth(parentId) + 1 : 0;
    pokemonEvolutionDepthById.set(pokemonId, depth);
    return depth;
}

function getPokemonEvolutionRoot(pokemonId) {
    if (pokemonEvolutionRootById.has(pokemonId)) return pokemonEvolutionRootById.get(pokemonId);
    const parentId = POKEMON_EVOLUTION_PARENT_BY_ID[pokemonId] || 0;
    const rootId = parentId ? getPokemonEvolutionRoot(parentId) : pokemonId;
    pokemonEvolutionRootById.set(pokemonId, rootId);
    return rootId;
}

for (const pokemon of POKEMON_DB) {
    const rootId = getPokemonEvolutionRoot(pokemon.id);
    const depth = getPokemonEvolutionDepth(pokemon.id);
    pokemonEvolutionMaxDepthByRoot.set(rootId, Math.max(pokemonEvolutionMaxDepthByRoot.get(rootId) || 0, depth));
}

// Forms whose base-stat total differs from the Pokédex default. Values are
// totals from the corresponding battle forms; cosmetic/stat-neutral forms use
// the normal POKEMON_BASE_STAT_TOTALS entry.
const FORM_BASE_STAT_TOTALS = {
    '658-ash': 640,
    '646-black': 700,
    '646-white': 700,
    '718-10': 486,
    '718-complete': 708,
    '746-school': 620,
    '720-unbound': 680,
    '800-dusk-mane': 680,
    '800-dawn-wings': 680,
    '800-ultra': 754,
    '888-crowned': 720,
    '889-crowned': 720,
    '890-eternamax': 1125,
    '898-shadow': 680,
    '898-ice': 680,
    '964-hero': 650
};
const FORM_BASE_STAT_POKEMON_IDS = new Set([646, 658, 718, 720, 746, 800, 888, 889, 890, 898, 964]);

function getPokemonBaseStatTotal(pokemonId, formSprite = null) {
    if (formSprite && Object.prototype.hasOwnProperty.call(FORM_BASE_STAT_TOTALS, formSprite)) {
        return FORM_BASE_STAT_TOTALS[formSprite];
    }
    if (pokemonId === 746) return 175; // Solo Form
    if (pokemonId === 718) return 600; // 50% Form
    if (pokemonId === 720) return 600; // Confined Form
    if (pokemonId === 964) return 457; // Zero Form
    return POKEMON_BASE_STAT_TOTALS[pokemonId] || 0;
}

function getPokemonBaseIncome(pokemon, formSprite = null, unlockedFormCount = 1) {
    const statTotal = getPokemonBaseStatTotal(pokemon.id, formSprite);
    const statsFactor = statTotal / 100;
    let multiplier;

    if (pokemon.id === 773) {
        multiplier = 75 * Math.max(1, unlockedFormCount);
    } else if (pokemon.id === 493) {
        multiplier = 1000 * Math.max(1, unlockedFormCount);
    } else if (pokemon.id === 891) {
        multiplier = 100;
    } else if (pokemon.id === 892) {
        multiplier = 200;
    } else if (pokemon.id === 789) {
        multiplier = 50;
    } else if (pokemon.id === 790) {
        multiplier = 100;
    } else if (pokemon.id === 791 || pokemon.id === 792) {
        multiplier = 600;
    } else if (pokemon.id === 808) {
        multiplier = 80;
    } else if (pokemon.id === 809) {
        multiplier = 800;
    } else if (pokemon.id === 720) {
        multiplier = formSprite && formSprite.includes('unbound') ? 800 : 700;
    } else if (PARADOX_POKEMON_IDS.has(pokemon.id)) {
        multiplier = HIGH_INCOME_PARADOX_IDS.has(pokemon.id) ? 170 : 120;
    } else if (pokemon.tier === '준전설') {
        multiplier = 150;
    } else if (pokemon.tier === '초전설') {
        multiplier = 500;
    } else if (pokemon.tier === '환상') {
        multiplier = 750;
    } else {
        const rootId = getPokemonEvolutionRoot(pokemon.id);
        const depth = getPokemonEvolutionDepth(pokemon.id);
        const maxDepth = pokemonEvolutionMaxDepthByRoot.get(rootId) || 0;
        if (maxDepth === 0) multiplier = 40;
        else if (maxDepth === 1) multiplier = depth === 0 ? 10 : 30;
        else multiplier = depth === 0 ? 1 : (depth === maxDepth ? 50 : 15);
    }

    return Math.round(multiplier * statsFactor * 100) / 100;
}

function getResearchRecipeBaseIncome(recipe) {
    const fixedFormIncome = {
        '646-white': 8000,
        '646-black': 8000,
        '800-dusk-mane': 8500,
        '800-dawn-wings': 8500,
        '800-ultra': 17000,
        '898-shadow': 5000,
        '898-ice': 5000,
        '483-origin': 4000,
        '484-origin': 4000,
        '487-origin': 4000
    }[recipe.sprite];
    if (fixedFormIncome) return fixedFormIncome;

    const pokemonId = recipe.id || recipe.ingredients?.[0]?.id;
    const pokemon = POKEMON_BY_ID[pokemonId];
    return pokemon ? getPokemonBaseIncome(pokemon, recipe.sprite || null) : (Number(recipe.income) || 1);
}

function getPokemonFormRollKey(pokemonId, formSprite) {
    if (formSprite) return formSprite;
    if (pokemonId === 493 || pokemonId === 773) return `${pokemonId}-normal`;
    return getBaseFileName(pokemonId);
}

function getRollCandidatesForPokemon(pokemon, forms) {
    const baseSprite = getBaseFileName(pokemon.id);
    const formCandidates = forms.map(form => ({ pokemon, form }));
    const hasBaseFormVariant = forms.some(form => getPokemonFormRollKey(pokemon.id, form.sprite) === getPokemonFormRollKey(pokemon.id, null));
    if (!hasBaseFormVariant) formCandidates.unshift({ pokemon, form: null });
    if (!LIMITED_FORM_POKEMON_IDS.has(pokemon.id)) return formCandidates;

    let cycle = pokemonFormRollCycles.get(pokemon.id);
    if (!cycle) {
        cycle = new Set();
        pokemonFormRollCycles.set(pokemon.id, cycle);
    }
    const available = formCandidates.filter(candidate => !cycle.has(getPokemonFormRollKey(pokemon.id, candidate.form?.sprite || null)));
    return available.length > 0 ? available : formCandidates;
}

function recordUnlockedPokemonForm(pokemonId, formSprite) {
    if (!LIMITED_FORM_POKEMON_IDS.has(pokemonId)) return 1;
    const key = getPokemonFormRollKey(pokemonId, formSprite);
    let cycle = pokemonFormRollCycles.get(pokemonId);
    if (!cycle) {
        cycle = new Set();
        pokemonFormRollCycles.set(pokemonId, cycle);
    }
    cycle.add(key);

    let unlocked = unlockedPokemonForms.get(pokemonId);
    if (!unlocked) {
        unlocked = new Set();
        unlockedPokemonForms.set(pokemonId, unlocked);
    }
    unlocked.add(key);

    const incomeCount = unlocked.size;
    let updatedExistingPokemon = false;
    for (const item of inventory) {
        if (item.pokemon.id === pokemonId) {
            item.income = getIncomeWithShinyBonus(getPokemonBaseIncome(item.pokemon, item.formSprite, incomeCount), item.isShiny);
            updatedExistingPokemon = true;
        }
    }
    if (updatedExistingPokemon) updateWorkspaceUI();

    const formKeys = new Set((POKEMON_FORM_VARIANTS_BY_ID.get(pokemonId) || []).map(form => getPokemonFormRollKey(pokemonId, form.sprite)));
    const baseKey = getPokemonFormRollKey(pokemonId, null);
    if (!formKeys.has(baseKey)) formKeys.add(baseKey);
    if (cycle.size >= formKeys.size) cycle.clear();
    return incomeCount;
}

// 2. Get Icon URL (Guaranteed file existence matching)
function getPokemonIconUrl(pokemon, isShiny, isMega = false, megaSprite = null, formSprite = null) {
    if (isMega && megaSprite && typeof getMegaIconUrl === 'function') {
        const megaIcon = getMegaIconUrl(megaSprite, isShiny);
        if (megaIcon) return megaIcon;
    }
    const gen = pokemon.gen || 1;
    if (formSprite) {
        const formVariant = getPokemonFormVariant(pokemon.id, formSprite);
        if (!formVariant) {
            return `asset/pokemon/icons/${gen}/${formSprite}${isShiny ? 's' : ''}.png`;
        }
        const formGen = formVariant?.iconGen || gen;
        if (formVariant.hasIcon) {
            if (isShiny && formVariant?.hasShinyIcon) {
                return `asset/pokemon/icons/${formGen}/${formSprite}s.png`;
            }
            return `asset/pokemon/icons/${formGen}/${formSprite}.png`;
        }
    }
    const fname = getBaseFileName(pokemon.id);
    
    // For form names (e.g., 487-altered), check if shiny icon exists
    if (isShiny) {
        return `asset/pokemon/icons/${gen}/${fname}s.png`;
    }
    return `asset/pokemon/icons/${gen}/${fname}.png`;
}

function getInventoryPokemonIconUrl(item) {
    return getPokemonIconUrl(item.pokemon, item.isShiny, item.isMega, item.megaSprite, item.formSprite);
}

function handleInventoryIconError(iconImg, item) {
    const fallbackUrl = getPokemonIconUrl(item.pokemon, false, item.isMega, item.megaSprite, item.formSprite);
    const absoluteFallbackUrl = new URL(fallbackUrl, document.baseURI).href;
    if (iconImg.dataset.fallbackApplied || iconImg.src === absoluteFallbackUrl) {
        iconImg.style.visibility = 'hidden';
        return;
    }
    iconImg.dataset.fallbackApplied = 'true';
    iconImg.src = fallbackUrl;
}

// 3. Play Animated Pokemon on Canvas (Instant from POKEMON_ATLAS / MEGA_ANIM_ATLAS, zero CORS issues)
function playPokemonAnimation(pokemon, isShiny, gender, isMega = false, megaSprite = null, formSprite = null, targetCanvas = pokemonCanvas, targetSprite = pokemonSprite) {
    if (!targetCanvas || !targetSprite) return;
    const isPrimaryCanvas = targetCanvas === pokemonCanvas;
    let animationState = pokemonAnimationStateByCanvas.get(targetCanvas);
    if (!animationState) {
        animationState = { generation: 0, interval: null };
        pokemonAnimationStateByCanvas.set(targetCanvas, animationState);
    }
    if (isPrimaryCanvas && animInterval) {
        clearInterval(animInterval);
        animInterval = null;
    } else if (animationState.interval) {
        clearInterval(animationState.interval);
        animationState.interval = null;
    }

    const myGeneration = isPrimaryCanvas ? ++animGeneration : ++animationState.generation;
    const ctx = targetCanvas.getContext('2d');
    const startFrameLoop = (render, delay) => {
        const interval = setInterval(render, delay);
        if (isPrimaryCanvas) animInterval = interval;
        else animationState.interval = interval;
    };

    // Always use canvas, keep raw sprite sheet img hidden to avoid sheet mosaic glitches
    targetSprite.style.display = 'none';
    targetCanvas.style.display = 'block';

    // Immediately clear the canvas so the previous pokemon's last frame doesn't linger
    // while the new sprite image is loading
    targetCanvas.classList.remove('revealed');
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.imageSmoothingEnabled = false;

    // Guard helper: returns true if this callback is now stale (a newer request has started)
    function isStale() { return isPrimaryCanvas ? myGeneration !== animGeneration : myGeneration !== animationState.generation; }

    // Mega evolution animation handling
    if (isMega && megaSprite) {
        const spriteUrl = (typeof getMegaSpriteUrl === 'function') 
            ? getMegaSpriteUrl(megaSprite, isShiny)
            : (isShiny ? `asset/pokemon/shiny/${megaSprite}.png` : `asset/pokemon/${megaSprite}.png`);

        if (typeof MEGA_ANIM_ATLAS !== 'undefined' && MEGA_ANIM_ATLAS[megaSprite]) {
            const atlasData = MEGA_ANIM_ATLAS[megaSprite];
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;
            targetCanvas.width = sw;
            targetCanvas.height = sh;

            const img = new Image();
            img.onload = () => {
                if (isStale()) return; // discard if superseded
                let frameIdx = 0;
                function renderMegaFrame() {
                    const f = frames[frameIdx];
                    ctx.clearRect(0, 0, sw, sh);
                    ctx.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
                    frameIdx = (frameIdx + 1) % frames.length;
                }
                renderMegaFrame();
                startFrameLoop(renderMegaFrame, 80);
                targetCanvas.classList.add('revealed');
            };
            img.onerror = () => {
                if (isStale()) return;
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(megaSprite, false) : `asset/pokemon/${megaSprite}.png`;
            };
            img.src = spriteUrl;
            return;
        } else {
            // Single-frame mega sprite
            const img = new Image();
            img.onload = () => {
                if (isStale()) return;
                targetCanvas.width = img.width || 64;
                targetCanvas.height = img.height || 64;
                ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
                ctx.drawImage(img, 0, 0);
                targetCanvas.classList.add('revealed');
            };
            img.onerror = () => {
                if (isStale()) return;
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(megaSprite, false) : `asset/pokemon/${megaSprite}.png`;
            };
            img.src = spriteUrl;
            return;
        }
    }

    const fname = formSprite || getBaseFileName(pokemon.id);
    let key = fname;
    let spriteUrl = `asset/pokemon/${fname}.png`;

    if (!formSprite && pokemon.id === 902 && gender === 'female') {
        key = isShiny ? 's_902-female' : '902-female';
        spriteUrl = isShiny ? 'asset/pokemon/shiny/902-female.png' : 'asset/pokemon/902-female.png';
    } else if (formSprite) {
        const formVariant = getPokemonFormVariant(pokemon.id, formSprite);
        const hasFormShiny = formVariant
            ? formVariant.hasShinySprite
            : (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(formSprite));
        if (isShiny && hasFormShiny) {
            key = `s_${formSprite}`;
            spriteUrl = `asset/pokemon/shiny/${formSprite}.png`;
        }
    } else if (isShiny) {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`s_${fname}`] || POKEMON_ATLAS[`s_${pokemon.id}`])) {
            key = POKEMON_ATLAS[`s_${fname}`] ? `s_${fname}` : `s_${pokemon.id}`;
            const sName = (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(fname)) ? fname : String(pokemon.id);
            spriteUrl = `asset/pokemon/shiny/${sName}.png`;
        } else {
            spriteUrl = `asset/pokemon/shiny/${fname}.png`;
        }
    } else if (gender === "female") {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`f_${fname}`] || POKEMON_ATLAS[`f_${pokemon.id}`])) {
            key = POKEMON_ATLAS[`f_${fname}`] ? `f_${fname}` : `f_${pokemon.id}`;
            const fName = (typeof EXISTING_FEMALE !== 'undefined' && EXISTING_FEMALE.has(fname)) ? fname : String(pokemon.id);
            spriteUrl = `asset/pokemon/female/${fName}.png`;
        }
    }

    const atlasData = formSprite
        ? ((typeof POKEMON_FORM_ATLAS !== 'undefined' && (POKEMON_FORM_ATLAS[key] || POKEMON_FORM_ATLAS[fname]))
            || (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname]))
            || null)
        : ((typeof POKEMON_ATLAS !== 'undefined')
            ? ((typeof POKEMON_GENDER_ATLAS !== 'undefined' && POKEMON_GENDER_ATLAS[key])
                || POKEMON_ATLAS[key] || POKEMON_ATLAS[fname] || POKEMON_ATLAS[String(pokemon.id)])
            : null);

    // Load sprite sheet image
    const img = new Image();
    img.onload = () => {
        if (isStale()) return; // discard if superseded by a newer roll
        if (atlasData && atlasData.f && atlasData.f.length > 0) {
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;

            targetCanvas.width = sw;
            targetCanvas.height = sh;

            let frameIdx = 0;
            function renderFrame() {
                const f = frames[frameIdx]; // [fx, fy, fw, fh, sx, sy]
                ctx.clearRect(0, 0, sw, sh);

                const fx = f[0];
                const fy = f[1];
                const fw = f[2];
                const fh = f[3];
                const sx = f[4];
                const sy = f[5];

                ctx.drawImage(img, fx, fy, fw, fh, sx, sy, fw, fh);
                frameIdx = (frameIdx + 1) % frames.length;
            }

            renderFrame();
            startFrameLoop(renderFrame, 80); // ~12.5 FPS smooth animation
        } else {
            // Absolute fallback: draw single clipped frame if atlas missing
            targetCanvas.width = 64;
            targetCanvas.height = 64;
            ctx.clearRect(0, 0, 64, 64);
            ctx.drawImage(img, 0, 0, 64, 64, 0, 0, 64, 64);
        }
        targetCanvas.classList.add('revealed');
    };

    img.onerror = () => {
        if (isStale()) return;
        // Fallback to default base png if variant image is missing
        if (spriteUrl !== `asset/pokemon/${fname}.png`) {
            img.src = `asset/pokemon/${fname}.png`;
        }
    };

    img.src = spriteUrl;
}

function stopPokemonAnimation(canvas = pokemonCanvas) {
    if (!canvas) return;
    if (canvas === pokemonCanvas) {
        if (animInterval) clearInterval(animInterval);
        animInterval = null;
        animGeneration++;
        return;
    }
    const state = pokemonAnimationStateByCanvas.get(canvas);
    if (!state) return;
    if (state.interval) clearInterval(state.interval);
    state.interval = null;
    state.generation++;
}

// --- 5-Stage RNG Logic ---

function executeRoll() {
    // 1단계: 몬스터볼 추첨
    // 몬스터볼 50%, 슈퍼볼 25%, 하이퍼볼 15%, 마스터볼 7.5%, 럭셔리볼 2.5%
    const ballRand = Math.random();
    let selectedBall = BALL_LIST[0]; // fallback
    let cumBallRate = 0;
    for (const b of BALL_LIST) {
        cumBallRate += b.rate;
        if (ballRand < cumBallRate) {
            selectedBall = b;
            break;
        }
    }

    // 2단계: 등급 추첨
    const tierRand = Math.random();
    let selectedTier = "일반";
    let tierRateCumulative = 0;
    for (const tier of TIER_LIST) {
        tierRateCumulative += TIER_RATES[tier] || 0;
        if (tierRand < tierRateCumulative) {
            selectedTier = tier;
            break;
        }
    }

    // 폼도 일반 포켓몬과 같은 한 개의 추첨 후보로 취급합니다.
    let selectedPokemon = null;
    let selectedFormVariant = null;
    let forcedGender = null;
    const forcedSelection = forcedNextPokemonSelection;
    forcedNextPokemonSelection = null;
    if (forcedSelection) {
        selectedPokemon = POKEMON_BY_ID[forcedSelection.id] || null;
        forcedGender = forcedSelection.gender || null;
        selectedFormVariant = getPokemonFormVariant(forcedSelection.id, forcedSelection.formSprite);
    }

    if (selectedPokemon) {
        selectedTier = selectedPokemon.tier;
    } else {
        const baseCandidates = getPokemonByTier(selectedTier);
        const candidateList = [];
        for (const pokemon of baseCandidates) {
            const forms = POKEMON_FORM_VARIANTS_BY_ID.get(pokemon.id) || [];
            candidateList.push(...getRollCandidatesForPokemon(pokemon, forms));
        }
        const selectedCandidate = candidateList[Math.floor(Math.random() * candidateList.length)];
        selectedPokemon = selectedCandidate.pokemon;
        selectedFormVariant = selectedCandidate.form;
    }

    // 4단계: 이로치(Shiny) 추첨
    // 1/4096 (빛나는 부적 보유시 1/1365) 또는 s,h,i 치트 활성화시 100% 확정
    let isShiny = false;
    if (forceNextShiny) {
        isShiny = true;
        forceNextShiny = false;
        if (shinyCheatIndicator) {
            shinyCheatIndicator.classList.remove('active');
        }
        console.log("✨ Guaranteed Shiny triggered!");
    } else {
        const shinyThreshold = (hasShinyCharm ? (1 / 1365) : (1 / 4096)) * getShinyChanceMultiplier();
        isShiny = Math.random() < shinyThreshold;
    }

    // 5단계: 성별 추첨
    // 수컷 50%, 암컷 50% (성별 고정 포켓몬은 생략/고정)
    let selectedGender = "무성";
    if (selectedPokemon.gender === "female") {
        selectedGender = "암컷 ♀";
    } else if (selectedPokemon.gender === "male") {
        selectedGender = "수컷 ♂";
    } else if (selectedPokemon.gender === "genderless") {
        selectedGender = "무성";
    } else if (forcedGender === "male") {
        selectedGender = "수컷 ♂";
    } else if (forcedGender === "female") {
        selectedGender = "암컷 ♀";
    } else {
        // 양성 (50:50)
        selectedGender = Math.random() < 0.5 ? "수컷 ♂" : "암컷 ♀";
    }

    const unlockedFormCount = recordUnlockedPokemonForm(selectedPokemon.id, selectedFormVariant?.sprite || null);
    const baseIncome = getPokemonBaseIncome(selectedPokemon, selectedFormVariant?.sprite || null, unlockedFormCount);

    return {
        uid: Date.now() + "_" + Math.random().toString(36).substr(2, 9),
        ball: selectedBall,
        type: getPokemonTypesForRoll(selectedPokemon, selectedFormVariant?.sprite || null),
        tier: selectedTier,
        pokemon: { ...selectedPokemon }, // Clone object so POKEMON_DB reference is never mutated
        formSprite: selectedFormVariant?.sprite || null,
        formName: getPokemonFormName(selectedPokemon, selectedFormVariant),
        isShiny: isShiny,
        gender: selectedGender,
        income: getIncomeWithShinyBonus(baseIncome, isShiny),
        isWorking: false
    };
}

// --- Tier Special Cinematic Effect (준전설, 환상, 초전설) ---
function triggerTierCinematicEffects(tier) {
    if (!tierCinematicOverlay || !tierParticlesContainer) return;

    // Reset overlay classes
    tierCinematicOverlay.className = "tier-cinematic-overlay";
    void tierCinematicOverlay.offsetWidth; // trigger reflow
    tierCinematicOverlay.classList.add(`active-${tier}`);

    // Glow on canvas
    if (pokemonCanvas) {
        pokemonCanvas.classList.remove('glow-준전설', 'glow-패러독스', 'glow-환상', 'glow-초전설');
        pokemonCanvas.classList.add(`glow-${tier}`);
    }

    // Announcement Banner
    if (tierAnnouncementBanner) {
        tierAnnouncementBanner.className = `tier-announcement-banner tier-${tier} show`;
        if (tierAnnounceTag) tierAnnounceTag.textContent = tier;
        if (tierAnnounceTitle) {
            const titles = {
                "준전설": "SUB-LEGENDARY DISCOVERY",
                "패러독스": "PARADOX ENCOUNTER",
                "환상": "MYTHICAL ENCOUNTER",
                "초전설": "ANCIENT LEGENDARY DESCENDS"
            };
            tierAnnounceTitle.textContent = titles[tier] || `${tier} 포켓몬 출현!`;
        }

        setTimeout(() => {
            if (tierAnnouncementBanner) tierAnnouncementBanner.classList.remove('show');
        }, 3200);
    }

    // Sparkle Particles
    tierParticlesContainer.innerHTML = '';
    const count = tier === "초전설" ? 32 : (tier === "환상" ? 24 : (tier === "패러독스" ? 20 : 16));
    const colors = {
        "준전설": ["#ffaa33", "#ffd700", "#ff8800"],
        "패러독스": ["#7de3ff", "#a889ff", "#e3f7ff"],
        "환상": ["#ff66cc", "#bb44ff", "#00f2ff"],
        "초전설": ["#ff3333", "#ffd700", "#ff0066"]
    }[tier] || ["#fff"];

    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
        const distMid = 55 + Math.random() * 35;
        const distEnd = 120 + Math.random() * 60;

        const star = document.createElement('div');
        star.className = 'shiny-sparkle';
        star.style.left = '50%';
        star.style.top = '50%';
        star.style.setProperty('--tx-start', '0px');
        star.style.setProperty('--ty-start', '0px');
        star.style.setProperty('--tx-mid', `${Math.cos(angle) * distMid}px`);
        star.style.setProperty('--ty-mid', `${Math.sin(angle) * distMid}px`);
        star.style.setProperty('--tx-end', `${Math.cos(angle) * distEnd}px`);
        star.style.setProperty('--ty-end', `${Math.sin(angle) * distEnd}px`);
        star.style.animationDelay = `${(i * 30)}ms`;

        // Color override
        const chosenColor = colors[i % colors.length];
        star.style.filter = `drop-shadow(0 0 8px ${chosenColor})`;

        tierParticlesContainer.appendChild(star);
    }
}

// --- Shiny Particles Effect (Pokemon Style Sparkles) ---
function triggerShinyEffects(slot = null) {
    const particlesContainer = slot?.shinyParticles || shinyParticlesContainer;
    const flashOverlay = slot?.shinyFlash || shinyFlashOverlay;
    const canvas = slot?.canvas || pokemonCanvas;
    if (!particlesContainer || !flashOverlay) return;

    // 1. Flash effect
    flashOverlay.classList.remove('active');
    void flashOverlay.offsetWidth; // trigger reflow
    flashOverlay.classList.add('active');

    // 2. Shiny Glow on Canvas
    if (canvas) {
        canvas.classList.add('shiny-glow');
    }

    // 3. Generate 16 spinning sparkle stars
    particlesContainer.innerHTML = '';
    const starCount = 18;

    for (let i = 0; i < starCount; i++) {
        const angle = (i / starCount) * Math.PI * 2 + (Math.random() * 0.3 - 0.15);
        const distMid = 45 + Math.random() * 25;
        const distEnd = 100 + Math.random() * 40;

        const txMid = Math.cos(angle) * distMid;
        const tyMid = Math.sin(angle) * distMid;
        const txEnd = Math.cos(angle) * distEnd;
        const tyEnd = Math.sin(angle) * distEnd;

        const star = document.createElement('div');
        star.className = 'shiny-sparkle';
        star.style.left = '50%';
        star.style.top = '50%';
        star.style.setProperty('--tx-start', '0px');
        star.style.setProperty('--ty-start', '0px');
        star.style.setProperty('--tx-mid', `${txMid}px`);
        star.style.setProperty('--ty-mid', `${tyMid}px`);
        star.style.setProperty('--tx-end', `${txEnd}px`);
        star.style.setProperty('--ty-end', `${tyEnd}px`);
        star.style.animationDelay = `${(i * 35)}ms`;

        particlesContainer.appendChild(star);
    }
}

// --- Cloud Save Change Notification Hook ---
function notifyGameStateChanged(immediate = false) {
    if (typeof window.onGameStateChanged === 'function') {
        window.onGameStateChanged(immediate);
    }
}

// --- Roll Animation & Presentation ---

let rareRevealQueue = Promise.resolve();

function getRollSlotElements(index = 0) {
    const root = rollSlotsContainer?.querySelector(`[data-roll-slot="${index}"]`);
    if (!root) return null;
    const suffix = index === 0 ? '' : `-bonus-${index}`;
    const byId = id => root.querySelector(`#${id}${suffix}`);
    return {
        index, root,
        ballStage: root.querySelector('.ball-stage'),
        ballImg: root.querySelector('.ball-img'),
        pokemonReveal: root.querySelector('.pokemon-reveal'),
        canvas: root.querySelector('.pokemon-canvas'),
        sprite: root.querySelector('.pokemon-sprite'),
        shinyBadge: root.querySelector('.shiny-badge'),
        shinyFlash: root.querySelector('.shiny-flash-overlay'),
        shinyParticles: root.querySelector('.shiny-particles-container'),
        tierOverlay: root.querySelector('.tier-cinematic-overlay'),
        tierParticles: root.querySelector('.tier-particles-container'),
        tierBanner: root.querySelector('.tier-announcement-banner'),
        resultBall: byId('result-ball'), resultType: byId('result-type'),
        resultTier: byId('result-tier'), resultPokemon: byId('result-pokemon'), resultGender: byId('result-gender')
    };
}

function resetRollSlot(slot) {
    if (!slot) return;
    stopPokemonAnimation(slot.canvas);
    slot.ballStage.style.display = 'flex';
    slot.pokemonReveal.style.display = 'none';
    slot.ballImg.className = 'ball-img';
    slot.ballImg.src = 'asset/pokeball/pb.png';
    slot.canvas.classList.remove('revealed', 'shiny-glow', 'glow-준전설', 'glow-패러독스', 'glow-환상', 'glow-초전설');
    slot.sprite.classList.remove('revealed');
    slot.shinyBadge.style.display = 'none';
    slot.shinyFlash?.classList.remove('active');
    if (slot.shinyParticles) slot.shinyParticles.replaceChildren();
    if (slot.tierOverlay) slot.tierOverlay.className = 'tier-cinematic-overlay';
    if (slot.tierParticles) slot.tierParticles.replaceChildren();
    if (slot.tierBanner) slot.tierBanner.classList.remove('show');
    slot.resultBall.textContent = '—';
    slot.resultBall.style.color = '';
    slot.resultType.replaceChildren();
    slot.resultType.textContent = '—';
    slot.resultType.className = 'info-value';
    slot.resultTier.textContent = '—';
    slot.resultTier.style.color = '';
    slot.resultPokemon.textContent = '—';
    slot.resultPokemon.style.color = '';
    slot.resultGender.textContent = '—';
    const ctx = slot.canvas.getContext('2d');
    ctx.clearRect(0, 0, slot.canvas.width, slot.canvas.height);
}

function animateRollSlot(result, slot) {
    return new Promise(resolve => {
        slot.ballImg.src = `asset/pokeball/${result.ball.id}.png`;
        slot.ballImg.className = 'ball-img shake';
        slot.resultBall.textContent = `${result.ball.name} (${(result.ball.rate * 100).toFixed(1)}%)`;
        slot.resultBall.style.color = '#fff';

        if (slot.index === 0) {
            setTimeout(() => { if (isRolling && typeof playSfx === 'function') playSfx('pb_move'); }, 120);
            setTimeout(() => { if (isRolling && typeof playSfx === 'function') playSfx('pb_move'); }, 540);
        }
        setTimeout(() => { if (isRolling) renderPokemonTypeIcons(slot.resultType, result.type); }, 320);
        setTimeout(() => {
            if (!isRolling) return;
            slot.resultTier.textContent = result.tier;
            slot.resultTier.style.color = {
                일반: 'var(--tier-일반)', 준전설: 'var(--tier-준전설)', 패러독스: 'var(--tier-패러독스)',
                환상: 'var(--tier-환상)', 초전설: 'var(--tier-초전설)'
            }[result.tier];
        }, 680);

        setTimeout(() => {
            if (!isRolling) return resolve();
            slot.ballImg.className = 'ball-img';
            slot.ballImg.src = `asset/pokeball/${result.ball.id}_open.png`;
            setTimeout(() => {
                if (!isRolling) return resolve();
                triggerReveal(result, slot).then(() => setTimeout(resolve, Math.round(900 * getRollCooldownMultiplier()))).catch(() => resolve());
            }, 150);
        }, 850);
    });
}

function roll() {
    if (isRolling) return;
    syncRollDisplaySlots();
    const drawCount = 1 + getAdditionalDrawSlotCount();
    if (inventory.length + drawCount > inventoryCapacity) {
        setRollStorageStatus(`포켓몬박스 공간이 부족합니다. ${drawCount}칸을 비우거나 용량을 확장하세요.`, true);
        if (isAutoRollActive) {
            isAutoRollActive = false;
            autoRollToggle.classList.remove('active');
            autoRollToggle.textContent = 'AUTO ROLL: OFF';
        }
        return;
    }
    setRollStorageStatus('');
    isRolling = true;
    rollBtn.disabled = true;
    rollBtn.classList.add('rolling');
    rollBtn.textContent = 'ROLLING...';

    const slots = Array.from({ length: 1 + getAdditionalDrawSlotCount() }, (_, index) => getRollSlotElements(index));
    slots.forEach(resetRollSlot);
    const results = slots.map(() => executeRoll());

    Promise.all(results.map((result, index) => animateRollSlot(result, slots[index]))).then(() => {
        refreshAchievementProgress();
        isRolling = false;
        rollBtn.disabled = false;
        rollBtn.classList.remove('rolling');
        rollBtn.textContent = 'ROLL';
        if (isAutoRollActive) setTimeout(roll, Math.round(850 * getRollCooldownMultiplier()));
    });
}

function triggerReveal(result, slot = getRollSlotElements(0)) {
    const rareTiers = new Set(['초전설', '준전설', '패러독스', '환상']);
    if (!rareTiers.has(result.tier)) {
        showPokemonReveal(result, slot);
        return Promise.resolve();
    }
    const revealPromise = rareRevealQueue.catch(() => {}).then(() => playRarePokemonReveal(result, slot)).then(() => showPokemonReveal(result, slot));
    rareRevealQueue = revealPromise.catch(() => {});
    return revealPromise;
}

const RARE_POKEMON_MUSIC = {
    144: ['battle_legendary_kanto', 52, 60], 145: ['battle_legendary_kanto', 52, 60],
    146: ['battle_legendary_kanto', 52, 60], 150: ['battle_legendary_kanto', 52, 60],
    151: ['battle_legendary_mew', 12, 22],
    243: ['battle_legendary_raikou', 78, 88], 244: ['battle_legendary_entei', 72, null],
    245: ['battle_legendary_suicune', 78, 88], 249: ['battle_legendary_lugia', 20, 30],
    250: ['battle_legendary_ho_oh', 50, 60],
    377: ['battle_legendary_regis_g5', 20, 30], 378: ['battle_legendary_regis_g5', 20, 30],
    379: ['battle_legendary_regis_g5', 20, 30], 382: ['battle_legendary_gro_kyo', 0, 20],
    383: ['battle_legendary_gro_kyo', 0, 20], 384: ['battle_legendary_rayquaza', 0, 20],
    380: ['battle_legendary_unova', 0, 8], 381: ['battle_legendary_unova', 0, 8],
    480: ['battle_legendary_lake_trio', 68, 80], 481: ['battle_legendary_lake_trio', 68, 80],
    482: ['battle_legendary_lake_trio', 68, 80], 483: ['battle_legendary_dia_pal', 122, 140],
    484: ['battle_legendary_dia_pal', 122, 140], 487: ['battle_legendary_giratina', 0, 11],
    485: ['battle_legendary_sinnoh', 0, 13], 488: ['battle_legendary_sinnoh', 0, 13],
    486: ['battle_legendary_regis_g6', 20, 30],
    638: ['battle_legendary_unova', 0, 8], 639: ['battle_legendary_unova', 0, 8],
    640: ['battle_legendary_unova', 0, 8], 641: ['battle_legendary_unova', 0, 8],
    642: ['battle_legendary_unova', 0, 8], 645: ['battle_legendary_unova', 0, 8],
    643: ['battle_legendary_res_zek', 0, 18], 644: ['battle_legendary_res_zek', 0, 18],
    646: ['battle_legendary_kyurem', 0, 18],
    716: ['battle_legendary_xern_yvel', 5, 15], 717: ['battle_legendary_xern_yvel', 5, 15],
    718: ['battle_legendary_xern_yvel', 5, 15]
};

function playRarePokemonMusic(pokemonId, onFinale) {
    const segment = RARE_POKEMON_MUSIC[pokemonId];
    if (!segment) return Promise.resolve(false);
    return new Promise(resolve => {
        let settled = false;
        const audio = new Audio(`asset/bgm/${segment[0]}.mp3`);
        const previousBgm = typeof bgmAudio !== 'undefined' ? bgmAudio : null;
        if (previousBgm && !previousBgm.paused) previousBgm.pause();
        audio.volume = typeof bgmVolume === 'number' ? bgmVolume : .5;
        let endTimer = null;
        let finaleTimer = null;
        const finish = () => {
            if (settled) return;
            settled = true;
            if (endTimer) clearInterval(endTimer);
            if (finaleTimer) clearTimeout(finaleTimer);
            audio.pause();
            if (previousBgm && previousBgm.paused) previousBgm.play().catch(() => {});
            resolve(true);
        };
        audio.addEventListener('loadedmetadata', () => {
            const clipLength = segment[2] == null ? Math.max(0, audio.duration - segment[1]) : segment[2] - segment[1];
            finaleTimer = setTimeout(onFinale, Math.max(0, clipLength - 2.7) * 1000);
            audio.currentTime = segment[1];
            audio.play().catch(finish);
            if (segment[2] != null) {
                endTimer = setInterval(() => {
                    if (audio.currentTime >= segment[2]) finish();
                }, 40);
                setTimeout(finish, Math.max(1000, (segment[2] - segment[1] + 2) * 1000));
            }
        }, { once: true });
        audio.onended = finish;
        audio.onerror = finish;
        setTimeout(finish, segment[2] == null ? 90000 : Math.max(5000, (segment[2] - segment[1] + 5) * 1000));
    });
}

function playRarePokemonReveal(result, slot = getRollSlotElements(0)) {
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.className = 'rare-reveal-cinematic';
        const halo = document.createElement('div');
        halo.className = 'rare-reveal-halo';
        const star = document.createElement('div');
        star.className = 'rare-reveal-star';
        const colors = result.type.map(type => TYPE_COLORS[type] || '#ffffff');
        const mixedColor = colors.length > 1 ? blendRevealColors(colors[0], colors[1]) : (colors[0] || '#ffffff');
        star.style.setProperty('--star-color', mixedColor);
        halo.style.setProperty('--star-color', mixedColor);
        overlay.append(halo, star);
        document.body.appendChild(overlay);
        overlay.classList.add('blackout');
        slot.ballStage.style.display = 'none';
        slot.pokemonReveal.style.display = 'none';

        let spinStartedAt = 0;
        let cryAudio = null;
        let finaleStarted = false;
        const beginFinale = () => {
            if (finaleStarted) return;
            finaleStarted = true;
            const spinAngle = spinStartedAt ? ((performance.now() - spinStartedAt) / 8000 * 360) % 360 : 0;
            star.style.setProperty('--star-angle', `${spinAngle}deg`);
            overlay.classList.add('star-grow');
            setTimeout(() => overlay.classList.add('white-flash'), 1450);
            setTimeout(() => {
                const cryKey = result.formSprite || String(result.pokemon.id);
                cryAudio = new Audio(`asset/cry/${cryKey}.m4a`);
                cryAudio.onerror = () => {
                    if (cryKey !== String(result.pokemon.id)) {
                        cryAudio.src = `asset/cry/${result.pokemon.id}.m4a`;
                        cryAudio.play().catch(() => {});
                    }
                };
                cryAudio.play().catch(() => {
                    if (cryKey !== String(result.pokemon.id)) {
                        cryAudio.src = `asset/cry/${result.pokemon.id}.m4a`;
                        cryAudio.play().catch(() => {});
                    }
                });
            }, 1650);
        };
        setTimeout(() => {
            spinStartedAt = performance.now();
            overlay.classList.add('star-spin');
        }, 250);
        playRarePokemonMusic(result.pokemon.id, beginFinale).then(hasMusic => {
            if (!hasMusic) {
                setTimeout(beginFinale, 1700);
                setTimeout(() => {
                    if (cryAudio) cryAudio.pause();
                    overlay.remove();
                    resolve();
                }, 4700);
                return;
            }
            beginFinale();
            if (cryAudio) cryAudio.pause();
            overlay.classList.add('fade-out');
            setTimeout(() => {
                overlay.remove();
                resolve();
            }, 180);
        });
    });
}

function blendRevealColors(colorA, colorB) {
    const toChannels = color => {
        const hex = String(color).replace('#', '');
        return [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) || 0);
    };
    const a = toChannels(colorA);
    const b = toChannels(colorB);
    return `#${a.map((channel, index) => Math.round((channel + b[index]) / 2).toString(16).padStart(2, '0')).join('')}`;
}

function showPokemonReveal(result, slot = getRollSlotElements(0)) {
    // 뽑기 결과가 나왔을 때 pb_rel 사운드 출력
    if (typeof playSfx === 'function') playSfx('pb_rel');

    // Switch stages: Hide ball, Show pokemon stage
    slot.ballStage.style.display = 'none';
    slot.pokemonReveal.style.display = 'flex';

    const genderKey = result.gender.includes("암컷") ? "female" : "male";
    playPokemonAnimation(result.pokemon, result.isShiny, genderKey, false, null, result.formSprite, slot.canvas, slot.sprite);
    
    // 이로치 연출 & 배지
    if (result.isShiny) {
        slot.shinyBadge.style.display = 'inline-block';
        triggerShinyEffects(slot);
    }

    // 희귀 등급 특별 시네마틱 연출
    if (result.tier === "준전설" || result.tier === "패러독스" || result.tier === "환상" || result.tier === "초전설") {
        if (slot.index === 0) {
            triggerTierCinematicEffects(result.tier);
        } else {
            slot.canvas.classList.add(`glow-${result.tier}`);
            const tag = slot.tierBanner?.querySelector('.tier-announce-tag');
            const title = slot.tierBanner?.querySelector('.tier-announce-title');
            if (tag) tag.textContent = result.tier;
            if (title) title.textContent = `${result.tier} 포켓몬 출현!`;
            if (slot.tierBanner) {
                slot.tierBanner.className = `tier-announcement-banner tier-${result.tier} show`;
                setTimeout(() => slot.tierBanner.classList.remove('show'), 2600);
            }
        }
    }

    // 정보창 갱신
    slot.resultPokemon.textContent = `#${result.pokemon.id} ${getInventoryPokemonName(result)}`;
    slot.resultPokemon.style.color = result.isShiny ? "#ffd700" : "var(--text-primary)";
    slot.resultGender.textContent = result.gender;

    // 통계 업데이트
    totalRolls++;
    totalRollsDisplay.textContent = totalRolls.toLocaleString();

    // 자동 삭제는 도감 기록과 결과 연출은 유지하고 박스 보관만 건너뜁니다.
    const autoDeleted = autoDeleteEnabled && getEffectivePokemonIncome(result) < autoDeleteIncomeThreshold;
    if (!autoDeleted) inventory.push(result);
    else setRollStorageStatus(`${getInventoryPokemonName(result)}: 초당 수익이 ${autoDeleteIncomeThreshold.toLocaleString()} 미만이라 자동 삭제했습니다.`, false);
    pokedexDiscovered.add(result.pokemon.id);
    recordPokemonAchievementEvents(result);
    refreshAchievementProgress(false);

    // UI 동기화
    updateInventoryUI();
    updatePokedexStats();
    notifyGameStateChanged(false);
}

// --- Auto Roll ---
autoRollToggle.addEventListener('click', () => {
    isAutoRollActive = !isAutoRollActive;
    if (isAutoRollActive) {
        autoRollToggle.classList.add('active');
        autoRollToggle.textContent = "AUTO ROLL: ON";
        if (!isRolling) roll();
    } else {
        autoRollToggle.classList.remove('active');
        autoRollToggle.textContent = "AUTO ROLL: OFF";
    }
});

rollBtn.addEventListener('click', roll);

// --- Inventory UI ---
function sortInventoryItems(items, mode) {
    const acquisitionOrder = new Map(inventory.map((item, index) => [item.uid, index]));
    const getOrder = item => acquisitionOrder.get(item.uid) ?? 0;
    return items.slice().sort((a, b) => {
        const orderDifference = getOrder(b) - getOrder(a);
        switch (mode) {
            case 'oldest': return -orderDifference;
            case 'dex-asc': return (a.pokemon.id - b.pokemon.id) || orderDifference;
            case 'dex-desc': return (b.pokemon.id - a.pokemon.id) || orderDifference;
            case 'income': return (getEffectivePokemonIncome(b) - getEffectivePokemonIncome(a)) || orderDifference;
            case 'newest':
            default: return orderDifference;
        }
    });
}

function updateInventoryBulkDeleteUI() {
    if (inventoryBulkDeleteToggle) {
        inventoryBulkDeleteToggle.textContent = inventoryBatchDeleteMode ? '선택 모드 종료' : '일괄 삭제';
        inventoryBulkDeleteToggle.classList.toggle('active', inventoryBatchDeleteMode);
        inventoryBulkDeleteToggle.setAttribute('aria-pressed', String(inventoryBatchDeleteMode));
    }
    if (inventoryBulkDeleteActions) inventoryBulkDeleteActions.hidden = !inventoryBatchDeleteMode;
    const selectedCount = Array.from(selectedInventoryDeleteUids).filter(uid => inventory.some(item => item.uid === uid && !item.isFavorite)).length;
    if (inventoryBulkDeleteCount) inventoryBulkDeleteCount.textContent = `선택 ${selectedCount.toLocaleString('ko-KR')}마리`;
    if (inventoryBulkDeleteConfirm) inventoryBulkDeleteConfirm.disabled = selectedCount === 0;
    inventoryGrid?.classList.toggle('batch-delete-mode', inventoryBatchDeleteMode);
}

function toggleInventoryBatchDeleteMode() {
    inventoryBatchDeleteMode = !inventoryBatchDeleteMode;
    selectedInventoryDeleteUids.clear();
    updateInventoryBulkDeleteUI();
    updateInventoryUI();
}

function confirmInventoryBatchDelete() {
    const selectedItems = inventory.filter(item => selectedInventoryDeleteUids.has(item.uid) && !item.isFavorite);
    if (selectedItems.length === 0) return;
    const hasProtectedRarity = selectedItems.some(item => item.isShiny || ['준전설', '패러독스', '초전설', '환상'].includes(item.tier));
    if (hasProtectedRarity && !window.confirm('선택한 포켓몬 중 전설·패러독스·환상 또는 이로치가 포함되어 있습니다. 정말 삭제할까요?')) return;
    const deletedUids = new Set(selectedItems.map(item => item.uid));
    inventory = inventory.filter(item => !deletedUids.has(item.uid));
    profilePokemonUids = profilePokemonUids.map(uid => deletedUids.has(uid) ? null : uid);
    workspaceSlots = workspaceSlots.map(item => item && deletedUids.has(item.uid) ? null : item);
    selectedInventoryDeleteUids.clear();
    inventoryBatchDeleteMode = false;
    setRollStorageStatus('');
    updateInventoryBulkDeleteUI();
    updateInventoryUI();
    updateWorkspaceUI();
    if (document.getElementById('profile-panel')?.classList.contains('active')) renderProfile();
    notifyGameStateChanged(false);
}

inventoryBulkDeleteToggle?.addEventListener('click', toggleInventoryBatchDeleteMode);
inventoryBulkDeleteConfirm?.addEventListener('click', confirmInventoryBatchDelete);
inventoryBulkDeleteCancel?.addEventListener('click', toggleInventoryBatchDeleteMode);

function getNextInventoryCapacityCost() {
    const completedUpgrades = Math.max(0, Math.ceil((inventoryCapacity - 30) / INVENTORY_CAPACITY_STEP));
    return Math.ceil(INVENTORY_CAPACITY_BASE_COST * Math.pow(INVENTORY_CAPACITY_COST_RATE, completedUpgrades));
}

function updateInventoryCapacityUI() {
    if (inventoryCapacityLabel) inventoryCapacityLabel.textContent = `보관함 ${inventory.length.toLocaleString('ko-KR')} / ${inventoryCapacity.toLocaleString('ko-KR')}`;
    if (!inventoryCapacityUpgradeBtn) return;
    const cost = getNextInventoryCapacityCost();
    const atMax = inventoryCapacity >= MAX_INVENTORY_CAPACITY;
    inventoryCapacityUpgradeBtn.textContent = atMax ? '최대 용량' : `용량 확장 · ${cost.toLocaleString('ko-KR')} 코인`;
    inventoryCapacityUpgradeBtn.disabled = atMax || pokeCoins < cost;
}

function setRollStorageStatus(message, isError = false) {
    if (!rollStorageStatus) return;
    rollStorageStatus.textContent = message;
    rollStorageStatus.classList.toggle('error', isError);
}

function upgradeInventoryCapacity() {
    const cost = getNextInventoryCapacityCost();
    if (inventoryCapacity >= MAX_INVENTORY_CAPACITY || pokeCoins < cost) return;
    pokeCoins -= cost;
    aShards = pokeCoins;
    inventoryCapacity = Math.min(MAX_INVENTORY_CAPACITY, inventoryCapacity + INVENTORY_CAPACITY_STEP);
    setRollStorageStatus('');
    updateCurrencyDisplays();
    updateInventoryCapacityUI();
    if (typeof playSfx === 'function') playSfx('buy');
    notifyGameStateChanged(true);
}

inventoryCapacityUpgradeBtn?.addEventListener('click', upgradeInventoryCapacity);
autoDeleteEnabledInput?.addEventListener('change', () => {
    autoDeleteEnabled = autoDeleteEnabledInput.checked;
    notifyGameStateChanged(true);
});
autoDeleteThresholdInput?.addEventListener('change', () => {
    autoDeleteIncomeThreshold = Math.max(0, Math.floor(Number(autoDeleteThresholdInput.value) || 0));
    autoDeleteThresholdInput.value = String(autoDeleteIncomeThreshold);
    notifyGameStateChanged(true);
});

if (inventorySortSelect) {
    inventorySortSelect.addEventListener('change', () => {
        inventorySortMode = inventorySortSelect.value;
        updateInventoryUI();
        notifyGameStateChanged(false);
    });
}

if (gymSortSelect) {
    gymSortSelect.addEventListener('change', () => {
        gymSortMode = gymSortSelect.value;
        openWorkspaceSelectModal(false);
        notifyGameStateChanged(false);
    });
}

function updateInventoryUI() {
    updateInventoryCapacityUI();
    updateInventoryBulkDeleteUI();
    inventoryGrid.innerHTML = '';
    
    if (inventory.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.style.gridColumn = "1 / -1";
        emptyMsg.style.textAlign = "center";
        emptyMsg.style.color = "var(--text-secondary)";
        emptyMsg.style.padding = "40px 0";
        emptyMsg.textContent = "포켓몬박스가 비어있습니다. 포켓몬을 뽑아보세요!";
        inventoryGrid.appendChild(emptyMsg);
        return;
    }

    sortInventoryItems(inventory, inventorySortMode).forEach(item => {
        const slot = document.createElement('div');
        slot.className = `inv-slot tier-${item.tier}`;
        if (item.isShiny) slot.classList.add('shiny');
        if (item.isWorking) slot.classList.add('working');
        if (item.isMega) slot.classList.add('mega');

        const iconImg = document.createElement('img');
        const iconSrc = getInventoryPokemonIconUrl(item);
        iconImg.onerror = () => handleInventoryIconError(iconImg, item);
        iconImg.src = iconSrc;
        slot.appendChild(iconImg);

        const favoriteButton = document.createElement('button');
        favoriteButton.type = 'button';
        favoriteButton.className = `inv-favorite-toggle${item.isFavorite ? ' active' : ''}`;
        favoriteButton.textContent = item.isFavorite ? '♥' : '♡';
        favoriteButton.setAttribute('aria-label', item.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가');
        favoriteButton.title = favoriteButton.getAttribute('aria-label');
        favoriteButton.addEventListener('click', event => {
            event.stopPropagation();
            item.isFavorite = !item.isFavorite;
            if (item.isFavorite) selectedInventoryDeleteUids.delete(item.uid);
            notifyGameStateChanged(false);
            updateInventoryUI();
        });
        slot.appendChild(favoriteButton);

        if (inventoryBatchDeleteMode) {
            const checkbox = document.createElement('span');
            const checked = selectedInventoryDeleteUids.has(item.uid) && !item.isFavorite;
            checkbox.className = `inv-batch-checkbox${checked ? ' checked' : ''}${item.isFavorite ? ' protected' : ''}`;
            checkbox.textContent = checked ? '✓' : '';
            checkbox.setAttribute('aria-hidden', 'true');
            slot.appendChild(checkbox);
            slot.classList.toggle('batch-selected', checked);
        }

        if (item.isShiny) {
            const shinyStar = document.createElement('span');
            shinyStar.className = 'inv-shiny-star';
            shinyStar.textContent = '✦';
            shinyStar.setAttribute('aria-label', '이로치');
            slot.appendChild(shinyStar);
        }

        const nameLabel = document.createElement('span');
        nameLabel.className = 'inv-slot-name';
        nameLabel.textContent = getInventoryPokemonName(item);
        slot.appendChild(nameLabel);

        // Click to open detail modal
        slot.addEventListener('click', () => {
            if (item.isWorking) return; // 작업 중인 포켓몬은 조작 불가
            if (inventoryBatchDeleteMode) {
                if (!item.isFavorite) {
                    if (selectedInventoryDeleteUids.has(item.uid)) selectedInventoryDeleteUids.delete(item.uid);
                    else selectedInventoryDeleteUids.add(item.uid);
                }
                updateInventoryBulkDeleteUI();
                updateInventoryUI();
                return;
            }
            openInventoryDetail(item);
        });

        inventoryGrid.appendChild(slot);
    });
}

// 4. Play Animated Pokemon in Detail Modal
function playDetailPokemonAnimation(pokemon, isShiny, gender, isMega = false, megaSprite = null, formSprite = null) {
    if (detailAnimInterval) {
        clearInterval(detailAnimInterval);
        detailAnimInterval = null;
    }

    if (!invDetailCanvas) return;
    const ctx = invDetailCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Check if Pokemon is Mega-evolved
    if (isMega && megaSprite) {
        const spriteUrl = (typeof getMegaSpriteUrl === 'function')
            ? getMegaSpriteUrl(megaSprite, isShiny)
            : (isShiny ? `asset/pokemon/shiny/${megaSprite}.png` : `asset/pokemon/${megaSprite}.png`);

        if (typeof MEGA_ANIM_ATLAS !== 'undefined' && MEGA_ANIM_ATLAS[megaSprite]) {
            const atlasData = MEGA_ANIM_ATLAS[megaSprite];
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;
            invDetailCanvas.width = sw;
            invDetailCanvas.height = sh;

            const img = new Image();
            img.onload = () => {
                let frameIdx = 0;
                function renderMegaDetailFrame() {
                    const f = frames[frameIdx];
                    ctx.clearRect(0, 0, sw, sh);
                    ctx.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
                    frameIdx = (frameIdx + 1) % frames.length;
                }
                renderMegaDetailFrame();
                detailAnimInterval = setInterval(renderMegaDetailFrame, 80);
            };
            img.onerror = () => {
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(megaSprite, false) : `asset/pokemon/${megaSprite}.png`;
            };
            img.src = spriteUrl;
            return;
        } else {
            const img = new Image();
            img.onload = () => {
                invDetailCanvas.width = img.width || 64;
                invDetailCanvas.height = img.height || 64;
                ctx.clearRect(0, 0, invDetailCanvas.width, invDetailCanvas.height);
                ctx.drawImage(img, 0, 0);
            };
            img.onerror = () => {
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(megaSprite, false) : `asset/pokemon/${megaSprite}.png`;
            };
            img.src = spriteUrl;
            return;
        }
    }

    const fname = formSprite || getBaseFileName(pokemon.id);
    let key = fname;
    let spriteUrl = `asset/pokemon/${fname}.png`;

    if (formSprite) {
        const formVariant = getPokemonFormVariant(pokemon.id, formSprite);
        const hasFormShiny = formVariant
            ? formVariant.hasShinySprite
            : (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(formSprite));
        if (isShiny && hasFormShiny) {
            key = `s_${formSprite}`;
            spriteUrl = `asset/pokemon/shiny/${formSprite}.png`;
        }
    } else if (isShiny) {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`s_${fname}`] || POKEMON_ATLAS[`s_${pokemon.id}`])) {
            key = POKEMON_ATLAS[`s_${fname}`] ? `s_${fname}` : `s_${pokemon.id}`;
            const sName = (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(fname)) ? fname : String(pokemon.id);
            spriteUrl = `asset/pokemon/shiny/${sName}.png`;
        } else {
            spriteUrl = `asset/pokemon/shiny/${fname}.png`;
        }
    } else if (gender === "female") {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`f_${fname}`] || POKEMON_ATLAS[`f_${pokemon.id}`])) {
            key = POKEMON_ATLAS[`f_${fname}`] ? `f_${fname}` : `f_${pokemon.id}`;
            const fName = (typeof EXISTING_FEMALE !== 'undefined' && EXISTING_FEMALE.has(fname)) ? fname : String(pokemon.id);
            spriteUrl = `asset/pokemon/female/${fName}.png`;
        }
    }

    const atlasData = formSprite
        ? ((typeof POKEMON_FORM_ATLAS !== 'undefined' && (POKEMON_FORM_ATLAS[key] || POKEMON_FORM_ATLAS[fname]))
            || (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname]))
            || null)
        : ((typeof POKEMON_ATLAS !== 'undefined')
            ? (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname] || POKEMON_ATLAS[String(pokemon.id)])
            : null);

    const img = new Image();
    img.onload = () => {
        if (atlasData && atlasData.f && atlasData.f.length > 0) {
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;

            invDetailCanvas.width = sw;
            invDetailCanvas.height = sh;

            let frameIdx = 0;
            function renderFrame() {
                const f = frames[frameIdx]; // [fx, fy, fw, fh, sx, sy]
                ctx.clearRect(0, 0, sw, sh);
                ctx.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
                frameIdx = (frameIdx + 1) % frames.length;
            }

            renderFrame();
            detailAnimInterval = setInterval(renderFrame, 80);
        } else {
            invDetailCanvas.width = 64;
            invDetailCanvas.height = 64;
            ctx.clearRect(0, 0, 64, 64);
            ctx.drawImage(img, 0, 0, 64, 64, 0, 0, 64, 64);
        }
    };

    img.onerror = () => {
        if (spriteUrl !== `asset/pokemon/${fname}.png`) {
            img.src = `asset/pokemon/${fname}.png`;
        }
    };

    img.src = spriteUrl;
}

function closeDetailModal() {
    if (detailAnimInterval) {
        clearInterval(detailAnimInterval);
        detailAnimInterval = null;
    }
    if (invDetailCanvas) {
        const ctx = invDetailCanvas.getContext('2d');
        ctx.clearRect(0, 0, invDetailCanvas.width, invDetailCanvas.height);
    }
    inventoryDetailModal.classList.remove('active');
}

function openInventoryDetail(item) {
    if (typeof playSfx === 'function') playSfx('menu_open');
    activeInventoryUid = item.uid;
    const genderKey = item.gender.includes("암컷") ? "female" : "male";
    playDetailPokemonAnimation(item.pokemon, item.isShiny, genderKey, item.isMega, item.megaSprite, item.formSprite);

    invDetailName.textContent = `#${item.pokemon.id} ${getInventoryPokemonName(item)} ${item.isShiny ? '⭐' : ''}`;
    invDetailType.textContent = `타입: ${item.pokemon.types.join(' / ')}`;
    invDetailTier.textContent = `등급: ${item.tier} (수익: +${getEffectivePokemonIncome(item)}/s)`;
    invDetailGender.textContent = `성별: ${item.gender}`;
    invReleaseBtn.disabled = !!item.isFavorite;
    invReleaseBtn.textContent = item.isFavorite ? '♥ 즐겨찾기 보호 중' : '삭제';

    inventoryDetailModal.classList.add('active');
}

// 놓아주기 (Release)
invReleaseBtn.addEventListener('click', () => {
    if (!activeInventoryUid) return;
    const idx = inventory.findIndex(item => item.uid === activeInventoryUid);
    if (idx !== -1) {
        if (inventory[idx].isFavorite) return;
        inventory.splice(idx, 1);
        profilePokemonUids = profilePokemonUids.map(uid => uid === activeInventoryUid ? null : uid);
        setRollStorageStatus('');
        updateInventoryUI();
        updateWorkspaceUI();
        if (document.getElementById('profile-panel')?.classList.contains('active')) renderProfile();
        notifyGameStateChanged(false);
    }
    closeDetailModal();
});

invCancelBtn.addEventListener('click', () => {
    closeDetailModal();
});

// --- Pokédex (도감) UI ---

function initPokedexFilters() {
    // Populate type filter options
    TYPE_LIST.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        pokedexTypeFilter.appendChild(opt);
    });

    // Populate tier filter options
    TIER_LIST.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        pokedexTierFilter.appendChild(opt);
    });

    pokedexTypeFilter.addEventListener('change', renderPokedex);
    pokedexTierFilter.addEventListener('change', renderPokedex);
    pokedexGenFilter.addEventListener('change', renderPokedex);
}

function updatePokedexStats() {
    pokedexDiscoveredEl.textContent = `발견: ${pokedexDiscovered.size}`;
    pokedexTotalEl.textContent = `/ ${POKEMON_DB.length}`;
}

function renderPokedex() {
    const fragment = document.createDocumentFragment();
    const selType = pokedexTypeFilter.value;
    const selTier = pokedexTierFilter.value;
    const selGen = pokedexGenFilter.value;

    const filtered = POKEMON_DB.filter(p => {
        if (selType !== "all" && !p.types.includes(selType)) return false;
        if (selTier !== "all" && p.tier !== selTier) return false;
        if (selGen !== "all" && p.gen !== parseInt(selGen)) return false;
        return true;
    });

    filtered.forEach(p => {
        const isDiscovered = pokedexDiscovered.has(p.id);
        const slot = document.createElement('div');
        slot.className = `dex-slot ${isDiscovered ? 'discovered' : 'undiscovered'}`;

        const idLabel = document.createElement('span');
        idLabel.className = 'dex-id';
        idLabel.textContent = `#${p.id}`;
        slot.appendChild(idLabel);

        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.fetchPriority = 'low';
        img.alt = isDiscovered ? p.name : '미발견 포켓몬';
        img.src = getPokemonIconUrl(p, false);
        img.onerror = () => {
            img.onerror = null;
            const fallbackIcon = `asset/pokemon/icons/${p.gen || 1}/${p.id}.png`;
            if (img.src !== fallbackIcon) img.src = fallbackIcon;
        };
        if (!isDiscovered) {
            // Silhouette or locked
            img.style.filter = "brightness(0) opacity(0.3)";
        }
        slot.appendChild(img);

        const nameLabel = document.createElement('span');
        nameLabel.className = 'dex-name';
        nameLabel.textContent = isDiscovered ? p.name : "???";
        slot.appendChild(nameLabel);

        fragment.appendChild(slot);
    });
    pokedexGrid.replaceChildren(fragment);
}

// --- Workspace (작업실) Logic ---

function finishLabGigantamax(now = Date.now()) {
    if (!labGigantamax) return;
    const completed = labGigantamax;
    if (completed.originalItem) {
        completed.originalItem.isWorking = false;
        if (completed.originalItem.pokemon?.id === 6) completed.originalItem.hasGigantamaxed = true;
        completed.originalItem.gigantamaxCooldownUntil = now + 10 * 60 * 1000;
        if (!inventory.some(item => item.uid === completed.originalItem.uid)) inventory.push(completed.originalItem);
    }
    labGigantamax = null;
    document.body.classList.remove('daisp-gigantamax-active');
    if (typeof stopDynamaxBgm === 'function') stopDynamaxBgm();
    updateInventoryUI();
    updateWorkspaceUI();
    if (researchPanel && researchPanel.classList.contains('active') && researchCurrentModule === 'daisp') {
        renderResearchModule('daisp');
        setResearchStatus(`${completed.name}의 다이맥스가 끝나 원본 포켓몬이 포켓몬박스로 돌아왔습니다. 10분 후 다시 사용할 수 있습니다.`);
    }
    notifyGameStateChanged(true);
}

// Income Loop (1초마다 자동 수입)
setInterval(() => {
    const now = Date.now();
    totalPlayTimeSeconds++;
    if (document.getElementById('profile-panel')?.classList.contains('active')) renderProfile();
    let currentIncome = 0;
    workspaceSlots.forEach(slotItem => {
        if (slotItem) {
            currentIncome += getEffectivePokemonIncome(slotItem);
        }
    });

    if (labGigantamax?.phase === 'transforming' && now >= labGigantamax.transformEndsAt) {
        labGigantamax.phase = 'active';
        document.body.classList.add('daisp-gigantamax-active');
        if (typeof playDynamaxBgmFrom === 'function') playDynamaxBgmFrom(170, false, 0, false, true);
        if (researchPanel && researchPanel.classList.contains('active') && researchCurrentModule === 'daisp') {
            renderResearchModule('daisp');
            const activeIncome = (labGigantamax.income || 1500)
                * getAchievementIncomeMultiplier(labGigantamax.pokemon?.id || 0)
                * getGlobalCoinIncomeMultiplier();
            setResearchStatus(`${labGigantamax.name} 다이맥스 완료! 100초간 초당 ${activeIncome.toLocaleString()} 포켓코인을 벌어요.`);
        }
        notifyGameStateChanged(true);
    }
    if (labGigantamax?.phase === 'active' && now >= labGigantamax.activeExpiresAt) finishLabGigantamax(now);
    if (labGigantamax?.phase === 'active') {
        currentIncome += (labGigantamax.income || 1500)
            * getAchievementIncomeMultiplier(labGigantamax.pokemon?.id || 0)
            * getGlobalCoinIncomeMultiplier();
    }

    if (currentIncome > 0) {
        pokeCoins += currentIncome;
        achievementStats.lifetimeCoinsEarned = (Number(achievementStats.lifetimeCoinsEarned) || 0) + currentIncome;
        aShards = pokeCoins;
        if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
        refreshAchievementProgress(false);
    }

    if (labGigantamax) {
        const timerEl = document.getElementById('daisp-timer');
        if (timerEl) {
            const transforming = labGigantamax.phase === 'transforming';
            const deadline = transforming ? labGigantamax.transformEndsAt : labGigantamax.activeExpiresAt;
            const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
            timerEl.textContent = `${transforming ? '다이맥스 연출' : '수익 종료까지'} ${Math.floor(seconds / 60)}분 ${String(seconds % 60).padStart(2, '0')}초`;
        }
    }
}, 1000);

function updateWorkspaceUI() {
    let activeWorkers = 0;
    let totalIncome = 0;
    syncWorkspaceSlots();

    for (let i = 0; i < workspaceSlots.length; i++) {
        const item = workspaceSlots[i];
        const previewEl = document.getElementById(`ws-preview-${i}`);
        const nameEl = document.getElementById(`ws-name-${i}`);
        const rateEl = document.getElementById(`ws-rate-${i}`);
        const btn = document.getElementById(`ws-btn-${i}`);

        if (item) {
            activeWorkers++;
            const effectiveIncome = getEffectivePokemonIncome(item);
            totalIncome += effectiveIncome;

            previewEl.innerHTML = '';
            const img = document.createElement('img');
            img.src = getInventoryPokemonIconUrl(item);
            img.onerror = () => handleInventoryIconError(img, item);
            previewEl.appendChild(img);

            nameEl.textContent = getInventoryPokemonName(item);
            nameEl.style.color = "var(--text-primary)";
            rateEl.textContent = `+${effectiveIncome}/s`;

            btn.textContent = "해제";
            btn.classList.add('remove-mode');
        } else {
            previewEl.innerHTML = '<span class="ws-slot-icon">🏠</span>';
            nameEl.textContent = "EMPTY";
            nameEl.style.color = "var(--text-secondary)";
            rateEl.textContent = "+0/s";

            btn.textContent = "배치";
            btn.classList.remove('remove-mode');
        }
    }

    workspaceIncomeVal.textContent = `+${totalIncome} / sec`;
    workspaceWorkersVal.textContent = `${activeWorkers} / ${workspaceSlots.length}`;
}

// Workspace Buttons
document.getElementById('workspace-grid')?.addEventListener('click', event => {
    const btn = event.target.closest('.ws-assign-btn');
    if (!btn) return;
    const index = Number(btn.id.replace('ws-btn-', ''));
    if (!Number.isInteger(index) || index < 0 || index >= workspaceSlots.length) return;
    if (workspaceSlots[index]) {
        const removed = workspaceSlots[index];
        workspaceSlots[index] = null;
        const invItem = inventory.find(it => it.uid === removed.uid);
        if (invItem) invItem.isWorking = false;
        updateWorkspaceUI();
        updateInventoryUI();
        notifyGameStateChanged(false);
    } else {
        activeWorkspaceSlotIndex = index;
        openWorkspaceSelectModal();
    }
});

function openWorkspaceSelectModal(playSound = true) {
    if (playSound && typeof playSfx === 'function') playSfx('menu_open');
    wsSelectGrid.innerHTML = '';
    const available = sortInventoryItems(inventory.filter(item => !item.isWorking), gymSortMode);

    if (available.length === 0) {
        const msg = document.createElement('div');
        msg.style.gridColumn = "1 / -1";
        msg.style.textAlign = "center";
        msg.style.color = "var(--text-secondary)";
        msg.style.padding = "30px 0";
        msg.textContent = "배치 가능한 포켓몬이 없습니다. (포켓몬박스가 비어있거나 모두 작업 중입니다)";
        wsSelectGrid.appendChild(msg);
    } else {
        available.forEach(item => {
            const slot = document.createElement('div');
            slot.className = `inv-slot tier-${item.tier}`;
            if (item.isShiny) slot.classList.add('shiny');

            const iconImg = document.createElement('img');
            iconImg.src = getInventoryPokemonIconUrl(item);
            iconImg.onerror = () => handleInventoryIconError(iconImg, item);
            slot.appendChild(iconImg);

            if (item.isShiny) {
                const shinyStar = document.createElement('span');
                shinyStar.className = 'inv-shiny-star';
                shinyStar.textContent = '✦';
                shinyStar.setAttribute('aria-label', '이로치');
                slot.appendChild(shinyStar);
            }

            const nameLabel = document.createElement('span');
            nameLabel.className = 'inv-slot-name';
            nameLabel.textContent = `${getInventoryPokemonName(item)} (+${getEffectivePokemonIncome(item)}/s)`;
            slot.appendChild(nameLabel);

            slot.addEventListener('click', () => {
                item.isWorking = true;
                workspaceSlots[activeWorkspaceSlotIndex] = item;
                achievementStats.gymPlacements = (Number(achievementStats.gymPlacements) || 0) + 1;
                workspaceSelectModal.classList.remove('active');
                updateWorkspaceUI();
                updateInventoryUI();
                refreshAchievementProgress(false);
                notifyGameStateChanged(false);
            });

            wsSelectGrid.appendChild(slot);
        });
    }

    workspaceSelectModal.classList.add('active');
}

// --- Overlay Panel Toggle Listeners ---

const closeBtns = document.querySelectorAll('.close-panel');
closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        inventoryPanel.classList.remove('active');
        collectionPanel.classList.remove('active');
        workspacePanel.classList.remove('active');
        researchPanel.classList.remove('active');
        settingsPanel.classList.remove('active');
        achievementsPanel.classList.remove('active');
        workspaceSelectModal.classList.remove('active');
        forcedPokemonModal.classList.remove('active');
        if (researchPreviewInterval) clearInterval(researchPreviewInterval);
        researchPreviewInterval = null;
        researchPreviewGeneration++;
        const megaModal = document.getElementById('mega-modal');
        if (megaModal) megaModal.classList.remove('active');
        const authModal = document.getElementById('auth-modal');
        if (authModal) authModal.classList.remove('active');
        const conflictModal = document.getElementById('cloud-conflict-modal');
        if (conflictModal) conflictModal.classList.remove('active');
        closeDetailModal();
    });
});

inventoryBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    updateInventoryUI();
    inventoryPanel.classList.add('active');
});

collectionBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    renderPokedex();
    updatePokedexStats();
    collectionPanel.classList.add('active');
});

workspaceBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    updateWorkspaceUI();
    workspacePanel.classList.add('active');
});

researchBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    openResearchLab();
});

settingsBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    settingsPanel.classList.add('active');
    // Sync sliders to current volumes (defined in bgm.js)
    if (typeof bgmVolume !== 'undefined') {
        const bgmSlider = document.getElementById('bgm-volume-slider');
        const bgmVal = document.getElementById('bgm-volume-value');
        if (bgmSlider) { bgmSlider.value = Math.round(bgmVolume * 100); updateSliderGradient(bgmSlider); }
        if (bgmVal) bgmVal.textContent = Math.round(bgmVolume * 100) + '%';
    }
    if (typeof sfxVolume !== 'undefined') {
        const sfxSlider = document.getElementById('sfx-volume-slider');
        const sfxVal = document.getElementById('sfx-volume-value');
        if (sfxSlider) { sfxSlider.value = Math.round(sfxVolume * 100); updateSliderGradient(sfxSlider); }
        if (sfxVal) sfxVal.textContent = Math.round(sfxVolume * 100) + '%';
    }
});

achievementsBtn.addEventListener('click', (e) => {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    refreshAchievementProgress();
    achievementsPanel.classList.add('active');
});

const regionAchievementSets = [
    { region: '관동', generation: '1세대', generationId: 1, min: 1, max: 151, range: '1번 ~ 151번', total: 151, trainer: 75 },
    { region: '성도', generation: '2세대', generationId: 2, min: 152, max: 251, range: '152번 ~ 251번', total: 100, trainer: 50 },
    { region: '호연', generation: '3세대', generationId: 3, min: 252, max: 386, range: '252번 ~ 386번', total: 135, trainer: 68 },
    { region: '신오', generation: '4세대', generationId: 4, min: 387, max: 493, range: '387번 ~ 493번', total: 107, trainer: 54 },
    { region: '하나', generation: '5세대', generationId: 5, min: 494, max: 649, range: '494번 ~ 649번', total: 156, trainer: 78 },
    { region: '칼로스', generation: '6세대', generationId: 6, min: 650, max: 721, range: '650번 ~ 721번', total: 72, trainer: 36 },
    { region: '알로라', generation: '7세대', generationId: 7, min: 722, max: 809, range: '722번 ~ 809번', total: 88, trainer: 44 },
    { region: '가라르', generation: '8세대', generationId: 8, min: 810, max: 898, range: '810번 ~ 898번', total: 89, trainer: 45 },
    { region: '팔데아', generation: '9세대', generationId: 9, min: 906, max: 1025, range: '906번 ~ 1025번', total: 120, trainer: 60 }
];

const ACHIEVEMENTS = [
    { id: 'dex.first-partner', tracker: 'newSpecies', category: 'pokedex', icon: '🌱', name: '첫 파트너', description: '네가 내게 처음 온 날', condition: '도감에 없는 새로운 포켓몬 뽑기', required: 1, reward: '1,000 포켓코인', rewardType: 'coins', rewardValue: 1000 },
    { id: 'dex.pokemon-lover', tracker: 'newSpecies', category: 'pokedex', icon: '🤝', name: '포켓몬 애호가', description: '점점 많아지는 친구들', condition: '도감에 없는 새로운 포켓몬 뽑기', required: 10, reward: '10,000 포켓코인', rewardType: 'coins', rewardValue: 10000 },
    { id: 'dex.collector', tracker: 'newSpecies', category: 'pokedex', icon: '📚', name: '포켓몬 수집가', description: '하나 하나 모두 소중한 존재', condition: '도감에 없는 새로운 포켓몬 뽑기', required: 100, reward: '100,000 포켓코인', rewardType: 'coins', rewardValue: 100000, rarity: 'rare' },
    { id: 'dex.master', tracker: 'newSpecies', category: 'pokedex', icon: '👑', name: '포켓몬 마스터', description: '우리는 모두 친구', condition: '도감에 없는 새로운 포켓몬 뽑기', required: 1025, reward: '추가 몬스터볼 · 동시 뽑기 +1', rewardType: 'extraBall', rewardValue: 1, rarity: 'legendary' },
    ...regionAchievementSets.flatMap(({ region, generation, generationId, min, max, range, total, trainer }) => {
        const condition = `${generation} 포켓몬 (도감번호 ${range}) 잠금해제`;
        return [
            { id: `dex.gen${generationId}.visitor`, tracker: 'generation', generationId, min, max, category: 'pokedex', icon: '🧭', name: `${region}지방 방문자`, description: `${region}지방 포켓몬 한 마리를 획득하세요!`, condition, required: 1, reward: `${generation} 수익 +10% (누적 +10%)`, rewardType: 'generationIncome', rewardValue: .1 },
            { id: `dex.gen${generationId}.trainer`, tracker: 'generation', generationId, min, max, category: 'pokedex', icon: '🗺️', name: `${region}지방 트레이너`, description: `${region}지방의 도감을 채우시려는군요!`, condition, required: trainer, reward: `${generation} 수익 +25% (누적 +35%)`, rewardType: 'generationIncome', rewardValue: .25, rarity: 'rare' },
            { id: `dex.gen${generationId}.expert`, tracker: 'generation', generationId, min, max, category: 'pokedex', icon: '🏅', name: `${region}지방 전문가`, description: `${region}지방 포켓몬을 모두 모으시다니, 대단한데요?`, condition, required: total, reward: `${generation} 수익 +65% (누적 +100%)`, rewardType: 'generationIncome', rewardValue: .65, rarity: 'legendary' }
        ];
    }),
    { id: 'dex.hisui.pioneer', tracker: 'hisui', category: 'pokedex', icon: '🏔️', name: '히스이지방 개척자', description: '히스이지방 포켓몬을 한 마리 만나보세요!', condition: '히스이 리전폼 또는 히스이 지방 신규 포켓몬 잠금해제', required: 1, reward: '히스이 포켓몬 수익 +20%', rewardType: 'hisuiIncome', rewardValue: .2 },
    { id: 'dex.hisui.investigator', tracker: 'hisui', category: 'pokedex', icon: '🔎', name: '히스이지방 조사원', description: '히스이지방 도감을 직접 채워나가시는군요!', condition: '히스이 리전폼 또는 히스이 지방 신규 포켓몬 잠금해제', required: 12, reward: '히스이 포켓몬 수익 +50%', rewardType: 'hisuiIncome', rewardValue: .5, rarity: 'rare' },
    { id: 'dex.hisui.researcher', tracker: 'hisui', category: 'pokedex', icon: '📜', name: '히스이지방 연구가', description: '히스이지방 포켓몬을 전부 기록하시다니, 대단한데요?', condition: '히스이 리전폼 또는 히스이 지방 신규 포켓몬 잠금해제', required: 24, reward: '히스이 포켓몬 수익 +130%', rewardType: 'hisuiIncome', rewardValue: 1.3, rarity: 'legendary' },
    { id: 'roll.first', tracker: 'rolls', category: 'roll', icon: '🎲', name: '새출발', description: 'PokeRNG를 처음 플레이하세요.', condition: '포켓몬 뽑기', required: 1, reward: '1,000 포켓코인', rewardType: 'coins', rewardValue: 1000 },
    { id: 'roll.player', tracker: 'rolls', category: 'roll', icon: '🧢', name: '플레이어', description: 'PokeRNG가 마음에 드셨나보네요.', condition: '포켓몬 뽑기', required: 100, reward: '뽑기 쿨타임 20% 감소', rewardType: 'rollCooldown', rewardValue: .2 },
    { id: 'roll.rookie', tracker: 'rolls', category: 'roll', icon: '🥉', name: '루키 도전자', description: '당신의 여정은 계속됩니다.', condition: '포켓몬 뽑기', required: 1000, reward: '획득 코인량 +50%', rewardType: 'globalCoinIncome', rewardValue: .5, rarity: 'rare' },
    { id: 'roll.challenger', tracker: 'rolls', category: 'roll', icon: '⚔️', name: '도전자', description: '전설의 포켓몬을 만나기 위하여!', condition: '포켓몬 뽑기', required: 10000, reward: '추가 몬스터볼 · 동시 뽑기 +1', rewardType: 'extraBall', rewardValue: 1, rarity: 'rare' },
    { id: 'roll.elite-four', tracker: 'rolls', category: 'roll', icon: '🏆', name: '사천왕', description: '와우, 얼마나 많은 포켓몬을 원하는거에요?', condition: '포켓몬 뽑기', required: 100000, reward: '이로치 확률 2배', rewardType: 'shinyChance', rewardValue: 2, rarity: 'legendary' },
    { id: 'roll.champion', tracker: 'rolls', category: 'roll', icon: '👑', name: '챔피언', description: '챔피언을 이길자 누가 있으랴.', condition: '포켓몬 뽑기', required: 1000000, reward: '💀', rewardType: 'displayOnly', rewardValue: '💀', rarity: 'legendary' },
    { id: 'roll.arceus', tracker: 'rolls', category: 'roll', icon: '✨', name: '뭐?', description: '당신이 아르세우스군요?', condition: '포켓몬 뽑기', required: 100000000, reward: '특별 메세지', rewardType: 'specialMessage', rewardValue: '당신이 아르세우스군요?', rarity: 'legendary' },
    { id: 'special.legendary-first', tracker: 'event', event: 'legendaryObtained', category: 'special', icon: '⚡', name: '전설', description: '당신의 첫 전설.', condition: '준전설 또는 초전설 포켓몬 획득', required: 1, reward: '체육관 배치 칸 +1', rewardType: 'gymSlot', rewardValue: 1, rarity: 'rare' },
    { id: 'special.mythical-first', tracker: 'event', event: 'mythicalObtained', category: 'special', icon: '🌠', name: '환상', description: '환상적인 확률의 포켓몬', condition: '환상 포켓몬 획득', required: 1, reward: '체육관 배치 칸 +4', rewardType: 'gymSlot', rewardValue: 4, rarity: 'legendary' },
    { id: 'special.shiny-first', tracker: 'event', event: 'shinyObtained', category: 'special', icon: '✦', name: '이로치', description: '색이 다른 포켓몬을 뽑으셨어요.', condition: '이로치 포켓몬 획득', required: 1, reward: '추가 몬스터볼 · 동시 뽑기 +1', rewardType: 'extraBall', rewardValue: 1, rarity: 'rare' },
    { id: 'special.shiny-legendary', tracker: 'event', event: 'shinyLegendaryObtained', category: 'special', icon: '✨', name: '이로치 전설', description: '색이 다른 전설 포켓몬을 뽑으시다니, 복권이라도 사러 가야겠네요!', condition: '이로치 준전설 또는 초전설 포켓몬 획득', required: 1, reward: '획득 코인량 +100% · 뽑기 쿨타임 -50%', rewardType: 'combinedLegendaryBonus', rewardValue: 1, rarity: 'legendary' },
    { id: 'special.shiny-mythical', tracker: 'event', event: 'shinyMythicalObtained', category: 'special', icon: '🌈', name: '이로치 환상', description: '와우... 로또라도 사야겠는걸요?', condition: '이로치 환상 포켓몬 획득', required: 1, reward: '이로치 확률 2배 · 추가 몬스터볼 +1', rewardType: 'combinedShinyBonus', rewardValue: 1, rarity: 'legendary' },
    { id: 'special.kalos-bond', tracker: 'objectives', category: 'special', icon: '💧', name: '칼로스의 유대', description: '타입 상성은 트레이너와 포켓몬의 유대를 뛰어넘을 수 없었습니다.', condition: '지우개굴닌자와 메가나무킹 잠금해제', objectives: [{ type: 'form', pokemonId: 658, formSprite: '2658-ash', label: '지우개굴닌자 잠금해제' }, { type: 'flag', flag: 'mega:254', label: '메가나무킹 잠금해제' }], required: 2, reward: '지우개굴닌자 수익 2500%', rewardType: 'pokemonIncome', rewardValue: 24, pokemonIds: [658], formSprites: ['2658-ash'], rarity: 'legendary' },
    { id: 'special.alola-champion', tracker: 'objectives', category: 'special', icon: '🏝️', name: '알로라의 초대 챔피언', description: '알로라지방의 파트너들.', condition: '미션 목록의 포켓몬 모두 잠금해제', objectives: [{ type: 'species', pokemonId: 25, label: '피카츄 잠금해제' }, { type: 'species', pokemonId: 722, label: '나몰빼미 잠금해제' }, { type: 'form', pokemonId: 745, formSprite: '745-dusk', label: '루가루암(황혼의 모습) 잠금해제' }, { type: 'species', pokemonId: 727, label: '어흥염 잠금해제' }, { type: 'species', pokemonId: 809, label: '멜메탈 잠금해제' }, { type: 'species', pokemonId: 804, label: '아고용 잠금해제' }], required: 6, reward: '칭호 · 미션 포켓몬 수익 500%', rewardType: 'titlePokemonIncome', rewardValue: 4, title: '알로라의 초대 챔피언', pokemonIds: [25, 722, 745, 727, 809, 804], rarity: 'legendary' },
    { id: 'special.world-champion', tracker: 'objectives', category: 'special', icon: '🏆', name: '포켓몬 월드 챔피언', description: '단델을 꺾은 자.', condition: '미션 목록의 포켓몬 모두 잠금해제', objectives: [{ type: 'species', pokemonId: 25, label: '피카츄 잠금해제' }, { type: 'species', pokemonId: 149, label: '망나뇽 잠금해제' }, { type: 'species', pokemonId: 94, label: '팬텀 잠금해제' }, { type: 'flag', flag: 'mega:448', label: '메가루카리오 잠금해제' }, { type: 'species', pokemonId: 83, label: '창파나이트 잠금해제' }, { type: 'species', pokemonId: 882, label: '어래곤 잠금해제' }], required: 6, reward: '칭호 · 미션 포켓몬 수익 500%', rewardType: 'titlePokemonIncome', rewardValue: 4, title: '포켓몬 월드 챔피언', pokemonIds: [25, 149, 94, 448, 83, 882], rarity: 'legendary' },
    { id: 'special.sinnoh-champion', tracker: 'objectives', category: 'special', icon: '⛰️', name: '신오지방 챔피언', description: '포켓몬스터 DP 유저들의 악몽', condition: '미션 목록의 포켓몬 모두 잠금해제', objectives: [{ type: 'species', pokemonId: 442, label: '화강돌 잠금해제' }, { type: 'species', pokemonId: 407, label: '로즈레이드 잠금해제' }, { type: 'species', pokemonId: 468, label: '토게키스 잠금해제' }, { type: 'species', pokemonId: 448, label: '루카리오 잠금해제' }, { type: 'species', pokemonId: 350, label: '밀로틱 잠금해제' }, { type: 'species', pokemonId: 445, label: '한카리아스 잠금해제' }], required: 6, reward: '칭호 · 미션 포켓몬 수익 500%', rewardType: 'titlePokemonIncome', rewardValue: 4, title: '신오지방 챔피언', pokemonIds: [442, 407, 468, 448, 350, 445], rarity: 'legendary' },
    { id: 'special.galar-champion', tracker: 'objectives', category: 'special', icon: '🛡️', name: '가라르지방 챔피언', description: '우리들이 동경하는 챔피언', condition: '미션 포켓몬과 거다이맥스 리자몽 사용 조건 달성', objectives: [{ type: 'species', pokemonId: 681, label: '킬가르도 잠금해제' }, { type: 'species', pokemonId: 887, label: '드래펄트 잠금해제' }, { type: 'species', pokemonId: 612, label: '액스라이즈 잠금해제' }, { type: 'species', pokemonId: 866, label: '마임꽁꽁 잠금해제' }, { type: 'species', pokemonId: 818, label: '인텔리레온 잠금해제' }, { type: 'event', event: 'gigantamaxCharizardUses', label: '리자몽 거다이맥스 1회' }], required: 6, reward: '칭호 · 미션 포켓몬 수익 500% (거다이맥스 중인 리자몽 제외)', rewardType: 'titlePokemonIncome', rewardValue: 4, title: '가라르지방 챔피언', pokemonIds: [681, 887, 612, 866, 818, 6], requireGigantamaxedPokemonId: 6, excludeGigantamaxPokemonId: 6, rarity: 'legendary' },
    { id: 'gym.first-placement', tracker: 'event', event: 'gymPlacements', category: 'gym', icon: '🏟️', name: '새내기 관장', description: '새로운 별이 하나 탄생했군요.', condition: '포켓몬 배치하기', required: 1, reward: '2,500 포켓코인', rewardType: 'coins', rewardValue: 2500 },
    { id: 'gym.first-paycheck', tracker: 'event', event: 'lifetimeCoinsEarned', category: 'gym', icon: '💰', name: '첫 월급', description: '좋아요, 계속 열심히 일해보자구요.', condition: '체육관 수익으로 포켓코인 획득', required: 10000, reward: '5,000 포켓코인', rewardType: 'coins', rewardValue: 5000 },
    { id: 'gym.coins-100k', tracker: 'event', event: 'lifetimeCoinsEarned', category: 'gym', icon: '🪙', name: '든든한 운영자금', description: '체육관이 꾸준한 수익을 내기 시작했습니다.', condition: '체육관 수익으로 포켓코인 획득', required: 100000, reward: '10,000 포켓코인', rewardType: 'coins', rewardValue: 10000 },
    { id: 'gym.coins-1m', tracker: 'event', event: 'lifetimeCoinsEarned', category: 'gym', icon: '📈', name: '황금 체육관', description: '이제 어디서든 이름난 체육관입니다.', condition: '체육관 수익으로 포켓코인 획득', required: 1000000, reward: '전체 포켓코인 수익 +10%', rewardType: 'globalCoinIncome', rewardValue: .1, rarity: 'rare' },
    { id: 'gym.coins-10m', tracker: 'event', event: 'lifetimeCoinsEarned', category: 'gym', icon: '🎟️', name: '대형 체육관', description: '체육관의 이름이 온 지방에 퍼졌습니다.', condition: '체육관 수익으로 포켓코인 획득', required: 10000000, reward: '추가 몬스터볼 · 동시 뽑기 +1', rewardType: 'extraBall', rewardValue: 1, rarity: 'legendary' },
    { id: 'gym.coins-100m', tracker: 'event', event: 'lifetimeCoinsEarned', category: 'gym', icon: '🌟', name: '체육관 재벌', description: '포켓몬 세계의 경제를 움직이는 거물이 되었습니다.', condition: '체육관 수익으로 포켓코인 획득', required: 100000000, reward: '체육관 배치 칸 +1', rewardType: 'gymSlot', rewardValue: 1, rarity: 'legendary' },
    ...[
        { id: 'kanto-birds', name: '하늘을 수놓는 세 전설', description: '관동의 전설의 새 세 마리를 모두 모았습니다.', pokemonIds: [144, 145, 146] },
        { id: 'johto-beasts', name: '불타오르는 세 전설', description: '성도를 누비는 전설의 포켓몬 세 마리를 모두 모았습니다.', pokemonIds: [243, 244, 245] },
        { id: 'hoenn-weather', name: '대지와 바다와 하늘', description: '호연의 날씨를 다스리는 전설을 모두 모았습니다.', pokemonIds: [382, 383, 384] },
        { id: 'hoenn-regis', name: '고대의 거인들', description: '호연의 고대 골렘 세 마리를 모두 깨웠습니다.', pokemonIds: [377, 378, 379] },
        { id: 'hoenn-lati', name: '마음으로 이어진 남매', description: '라티오스와 라티아스를 모두 만났습니다.', pokemonIds: [380, 381] },
        { id: 'sinnoh-lakes', name: '호수의 기억과 감정', description: '신오의 호수를 지키는 세 포켓몬을 모두 모았습니다.', pokemonIds: [480, 481, 482] },
        { id: 'sinnoh-creation', name: '창조의 신화', description: '신오의 창조 신화에 등장하는 전설을 모두 모았습니다.', pokemonIds: [483, 484, 487] },
        { id: 'unova-tao', name: '하나의 진실과 이상', description: '하나지방의 용 세 마리를 모두 만났습니다.', pokemonIds: [643, 644, 646] },
        { id: 'unova-swords', name: '정의를 지키는 검', description: '정의를 지키는 세 포켓몬을 모두 모았습니다.', pokemonIds: [638, 639, 640] },
        { id: 'unova-forces', name: '하늘을 다스리는 힘', description: '자연의 힘을 다스리는 포켓몬들을 모두 모았습니다.', pokemonIds: [641, 642, 645] },
        { id: 'kalos-aura', name: '생명의 순환', description: '칼로스의 생명과 순환을 상징하는 전설을 모두 모았습니다.', pokemonIds: [716, 717, 718] },
        { id: 'alola-tapus', name: '섬의 수호자들', description: '알로라 네 섬의 수호신을 모두 만났습니다.', pokemonIds: [785, 786, 787, 788] },
        { id: 'galar-heroes', name: '검과 방패의 영웅', description: '가라르를 구한 두 영웅을 모두 만났습니다.', pokemonIds: [888, 889] },
        { id: 'paldea-ruins', name: '봉인된 재앙', description: '팔데아의 사흉을 모두 모았습니다.', pokemonIds: [1001, 1002, 1003, 1004] }
    ].map(series => ({ id: `special.legendary-series.${series.id}`, tracker: 'objectives', category: 'special', icon: '🌌', name: series.name, description: series.description, condition: '시리즈의 전설 포켓몬 모두 잠금해제', objectives: series.pokemonIds.map(pokemonId => ({ type: 'species', pokemonId, label: `${POKEMON_BY_ID[pokemonId]?.name || `#${pokemonId}`} 잠금해제` })), required: series.pokemonIds.length, reward: '해당 시리즈 포켓몬 수익 +50%', rewardType: 'seriesIncome', rewardValue: .5, pokemonIds: series.pokemonIds, rarity: 'rare' })),
    ...[
        { id: 'hoenn', name: '별과 시간의 기원', description: '호연의 환상 포켓몬들을 모두 만났습니다.', pokemonIds: [385, 386] },
        { id: 'sinnoh', name: '새로운 세계의 신화', description: '신오의 환상 포켓몬들을 모두 모았습니다.', pokemonIds: [489, 490, 491, 492, 493] },
        { id: 'unova', name: '하나의 환상적인 만남', description: '하나의 환상 포켓몬들을 모두 모았습니다.', pokemonIds: [494, 647, 648, 649] },
        { id: 'kalos', name: '칼로스의 숨겨진 전설', description: '칼로스의 환상 포켓몬들을 모두 모았습니다.', pokemonIds: [719, 720, 721] },
        { id: 'alola', name: '알로라의 환상', description: '알로라의 환상 포켓몬들을 모두 모았습니다.', pokemonIds: [801, 802, 807] },
        { id: 'galar', name: '가라르의 신비한 방문자', description: '가라르의 환상 포켓몬들을 모두 모았습니다.', pokemonIds: [808, 809, 893] }
    ].map(series => ({ id: `special.mythical-series.${series.id}`, tracker: 'objectives', category: 'special', icon: '💫', name: series.name, description: series.description, condition: '시리즈의 환상 포켓몬 모두 잠금해제', objectives: series.pokemonIds.map(pokemonId => ({ type: 'species', pokemonId, label: `${POKEMON_BY_ID[pokemonId]?.name || `#${pokemonId}`} 잠금해제` })), required: series.pokemonIds.length, reward: '해당 시리즈 포켓몬 수익 +50%', rewardType: 'seriesIncome', rewardValue: .5, pokemonIds: series.pokemonIds, rarity: 'legendary' }))
];

const HISUI_NEW_POKEMON_IDS = new Set([899, 900, 901, 902, 903, 904, 905]);

function getHisuiUnlockCount() {
    let count = 0;
    for (const id of HISUI_NEW_POKEMON_IDS) {
        if (pokedexDiscovered.has(id)) count++;
    }
    for (const variant of POKEMON_FORM_VARIANTS) {
        if (variant.group !== 'hisui') continue;
        if (unlockedPokemonForms.get(variant.pokemonId)?.has(variant.sprite)
            || inventory.some(item => item.pokemon.id === variant.pokemonId && item.formSprite === variant.sprite)) count++;
    }
    return count;
}

function isAchievementObjectiveComplete(objective) {
    if (!objective) return false;
    if (objective.type === 'species') return pokedexDiscovered.has(objective.pokemonId);
    if (objective.type === 'form') {
        const key = `form:${objective.pokemonId}:${objective.formSprite}`;
        return achievementFlags.has(key)
            || inventory.some(item => item.pokemon.id === objective.pokemonId && item.formSprite === objective.formSprite);
    }
    if (objective.type === 'flag') return achievementFlags.has(objective.flag);
    if (objective.type === 'event') return (Number(achievementStats[objective.event]) || 0) >= (objective.required || 1);
    return false;
}

function getAchievementMetric(achievement) {
    if (achievement.tracker === 'newSpecies') return pokedexDiscovered.size;
    if (achievement.tracker === 'rolls') return totalRolls;
    if (achievement.tracker === 'hisui') return getHisuiUnlockCount();
    if (achievement.tracker === 'event') {
        const value = Number(achievementStats[achievement.event]) || 0;
        return achievement.event === 'lifetimeCoinsEarned' ? Math.floor(value) : value;
    }
    if (achievement.tracker === 'objectives') return (achievement.objectives || []).filter(isAchievementObjectiveComplete).length;
    if (achievement.tracker === 'generation') {
        return Array.from(pokedexDiscovered).filter(id => id >= achievement.min && id <= achievement.max).length;
    }
    return 0;
}

function recordPokemonAchievementEvents(result) {
    if (!result?.pokemon) return;
    const tier = result.tier || result.pokemon.tier;
    const isLegendary = tier === '준전설' || tier === '초전설';
    const isMythical = tier === '환상';
    if (isLegendary) achievementStats.legendaryObtained = 1;
    if (isMythical) achievementStats.mythicalObtained = 1;
    if (result.isShiny) achievementStats.shinyObtained = 1;
    if (result.isShiny && isLegendary) achievementStats.shinyLegendaryObtained = 1;
    if (result.isShiny && isMythical) achievementStats.shinyMythicalObtained = 1;
    if (result.formSprite) achievementFlags.add(`form:${result.pokemon.id}:${result.formSprite}`);
}

function getGymSlotCapacity() {
    const bonus = ACHIEVEMENTS
        .filter(achievement => achievement.rewardType === 'gymSlot' && claimedAchievementIds.has(achievement.id))
        .reduce((sum, achievement) => sum + achievement.rewardValue, 0);
    return 5 + bonus;
}

function syncWorkspaceSlots() {
    const capacity = getGymSlotCapacity();
    if (workspaceSlots.length < capacity) workspaceSlots.push(...Array(capacity - workspaceSlots.length).fill(null));
    if (workspaceSlots.length > capacity) workspaceSlots.length = capacity;
    const grid = document.getElementById('workspace-grid');
    if (!grid) return;
    grid.classList.toggle('has-overflow-slots', capacity > 8);

    while (grid.querySelectorAll('.workspace-card').length < capacity) {
        const index = grid.querySelectorAll('.workspace-card').length;
        const card = document.createElement('div');
        card.className = 'workspace-card';
        card.dataset.wsSlot = String(index);
        card.innerHTML = `<div class="ws-slot-preview" id="ws-preview-${index}"><span class="ws-slot-icon">🏟️</span></div><div class="ws-slot-info"><span class="ws-slot-name" id="ws-name-${index}">EMPTY</span><span class="ws-slot-rate" id="ws-rate-${index}">+0/s</span></div><button class="ws-assign-btn" id="ws-btn-${index}">배치</button>`;
        grid.appendChild(card);
    }
    while (grid.querySelectorAll('.workspace-card').length > capacity) grid.lastElementChild?.remove();
}

function updateTrainerTitleBadge() {
    const badge = document.getElementById('trainer-title-badge');
    if (!badge) return;
    const titles = ACHIEVEMENTS
        .filter(achievement => achievement.rewardType === 'titlePokemonIncome' && achievement.title && claimedAchievementIds.has(achievement.id))
        .map(achievement => achievement.title);
    badge.hidden = titles.length === 0;
    badge.textContent = titles.length ? `🏅 ${titles[titles.length - 1]}` : '';
    badge.title = titles.join(' · ');
}

function formatPlayTime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    return days ? `${days}일 ${hours}시간 ${minutes}분` : `${hours}시간 ${minutes}분`;
}

function renderProfile() {
    const stats = document.getElementById('profile-stats');
    const titleSelect = document.getElementById('profile-title-select');
    const showcase = document.getElementById('profile-showcase');
    const box = document.getElementById('profile-pokemon-box');
    if (!stats || !titleSelect || !showcase || !box) return;
    const topEarner = [...inventory].sort((a,b) => getEffectivePokemonIncome(b) - getEffectivePokemonIncome(a))[0];
    stats.innerHTML = `<div><small>플레이 시간</small><b>${formatPlayTime(totalPlayTimeSeconds)}</b></div><div><small>총 뽑기</small><b>${totalRolls.toLocaleString('ko-KR')}회</b></div><div><small>최고 수익 포켓몬</small><b>${topEarner ? `${getInventoryPokemonName(topEarner)} · ${getEffectivePokemonIncome(topEarner).toLocaleString('ko-KR')}/s` : '없음'}</b></div>`;
    const titles = ACHIEVEMENTS.filter(a => a.rewardType === 'titlePokemonIncome' && claimedAchievementIds.has(a.id)).map(a => a.title);
    titleSelect.replaceChildren(new Option('칭호 없음', ''));
    titles.forEach(title => titleSelect.add(new Option(title, title)));
    if (profileTitle && !titles.includes(profileTitle)) profileTitle = '';
    titleSelect.value = profileTitle;
    showcase.replaceChildren();
    for (let i=0;i<6;i++) {
        const item = inventory.find(p => p.uid === profilePokemonUids[i]);
        const card = document.createElement('button'); card.type='button'; card.className='profile-pokemon-card';
        if (item) {
            const img=document.createElement('img'); img.src=getInventoryPokemonIconUrl(item); img.onerror=()=>handleInventoryIconError(img,item);
            const name=document.createElement('b'); name.textContent=getInventoryPokemonName(item);
            const ball=document.createElement('img'); ball.className='profile-ball-badge'; ball.src=`asset/pokeball/${item.ball?.id || 'pb'}.png`; ball.alt=`${item.ball?.name || '몬스터볼'}`;
            card.append(img,name,ball); card.title='눌러서 전시할 포켓몬 변경';
        } else card.innerHTML='<span>＋</span><small>포켓몬 선택</small>';
        card.addEventListener('click',()=>openProfilePokemonPicker(i));
        showcase.appendChild(card);
    }
    box.replaceChildren();
}

function openProfilePokemonPicker(slotIndex) {
    activeProfileSlotIndex = slotIndex;
    const picker = document.getElementById('profile-picker-modal');
    const sort = document.getElementById('profile-picker-sort');
    if (sort) sort.value = profilePickerSortMode;
    renderProfilePokemonPicker();
    if (picker) picker.hidden = false;
}

function renderProfilePokemonPicker() {
    const list = document.getElementById('profile-picker-list');
    if (!list) return;
    list.replaceChildren();
    sortInventoryItems(inventory, profilePickerSortMode).forEach(item => {
        const card = document.createElement('button'); card.type='button'; card.className='profile-picker-item';
        const img=document.createElement('img'); img.src=getInventoryPokemonIconUrl(item); img.onerror=()=>handleInventoryIconError(img,item);
        const info=document.createElement('span'); info.textContent=`${getInventoryPokemonName(item)} · +${getEffectivePokemonIncome(item)}/s`;
        const ball=document.createElement('img'); ball.className='profile-picker-ball'; ball.src=`asset/pokeball/${item.ball?.id || 'pb'}.png`; ball.alt='';
        card.append(img,info,ball);
        card.classList.toggle('selected',profilePokemonUids[activeProfileSlotIndex] === item.uid);
        card.addEventListener('click',()=>{
            const previousIndex = profilePokemonUids.indexOf(item.uid);
            const replacedUid = profilePokemonUids[activeProfileSlotIndex] || null;
            if (previousIndex >= 0 && previousIndex !== activeProfileSlotIndex) profilePokemonUids[previousIndex] = replacedUid;
            profilePokemonUids[activeProfileSlotIndex] = item.uid;
            profilePokemonUids.length = 6;
            document.getElementById('profile-picker-modal').hidden = true;
            renderProfile(); notifyGameStateChanged(true);
        });
        list.appendChild(card);
    });
}

document.getElementById('profile-btn')?.addEventListener('click',()=>{document.querySelectorAll('.overlay-panel.active').forEach(panel=>panel.classList.remove('active'));renderProfile();document.getElementById('profile-panel')?.classList.add('active');});
document.getElementById('profile-title-select')?.addEventListener('change',event=>{profileTitle=event.target.value;renderProfile();notifyGameStateChanged(true);});
document.getElementById('close-profile-panel')?.addEventListener('click',()=>document.getElementById('profile-panel')?.classList.remove('active'));
document.getElementById('profile-picker-close')?.addEventListener('click',()=>document.getElementById('profile-picker-modal').hidden=true);
document.getElementById('profile-picker-sort')?.addEventListener('change',event=>{profilePickerSortMode=event.target.value;renderProfilePokemonPicker();});

function getAchievementProgress(achievement) {
    return Math.min(achievement.required, Math.max(0, Number(achievementProgress[achievement.id]) || 0));
}

function getClaimableAchievements() {
    return ACHIEVEMENTS.filter(achievement =>
        getAchievementProgress(achievement) >= achievement.required && !claimedAchievementIds.has(achievement.id)
    );
}

function refreshAchievementProgress(render = true) {
    let progressChanged = false;
    for (const achievement of ACHIEVEMENTS) {
        const current = Math.min(achievement.required, getAchievementMetric(achievement));
        const previous = Math.min(achievement.required, Number(achievementProgress[achievement.id]) || 0);
        achievementProgress[achievement.id] = Math.max(
            previous,
            current
        );
        if (achievementProgress[achievement.id] !== previous) progressChanged = true;
    }
    const completedCount = ACHIEVEMENTS.filter(achievement => getAchievementProgress(achievement) >= achievement.required).length;
    const overviewCount = document.querySelector('.achievement-overview-copy strong');
    if (overviewCount) overviewCount.innerHTML = `${completedCount.toLocaleString('ko-KR')} <small>/ ${ACHIEVEMENTS.length}</small>`;
    const overviewFill = document.querySelector('.achievement-overview-track span');
    if (overviewFill) overviewFill.style.width = `${ACHIEVEMENTS.length ? (completedCount / ACHIEVEMENTS.length) * 100 : 0}%`;
    updateAchievementClaimButton();
    updateClaimReadyAchievementsButton();
    updateTrainerTitleBadge();
    document.querySelectorAll('.achievement-filter').forEach(button => {
        const count = ACHIEVEMENTS.filter(achievement => achievement.category === button.dataset.achievementFilter).length;
        const countEl = button.querySelector('span');
        if (countEl) countEl.textContent = String(count);
    });
    if (render) renderAchievementPreview(activeAchievementCategory);
    else if (progressChanged && achievementsPanel?.classList.contains('active')) {
        const list = document.getElementById('achievement-list');
        const previousScroll = list?.scrollTop || 0;
        renderAchievementPreview(activeAchievementCategory);
        if (list) list.scrollTop = previousScroll;
    }
}

function updateAchievementClaimButton() {
    if (!claimAllAchievementsBtn) return;
    const unclaimedCount = ACHIEVEMENTS.filter(achievement => !claimedAchievementIds.has(achievement.id)).length;
    claimAllAchievementsBtn.textContent = unclaimedCount
        ? `모든 업적 보상 받기 (${unclaimedCount})`
        : '모든 업적 보상 받기';
    claimAllAchievementsBtn.disabled = unclaimedCount === 0;
    if (achievementClaimStatus) {
        achievementClaimStatus.textContent = unclaimedCount
            ? `업적 조건과 관계없이 미수령 보상 ${unclaimedCount}개를 모두 받을 수 있습니다.`
            : '이미 모든 업적 보상을 받았습니다.';
    }
}

function updateClaimReadyAchievementsButton() {
    if (!claimReadyAchievementsBtn) return;
    const readyCount = ACHIEVEMENTS.filter(achievement =>
        !claimedAchievementIds.has(achievement.id) && getAchievementProgress(achievement) >= achievement.required
    ).length;
    claimReadyAchievementsBtn.textContent = readyCount ? `완료 보상 모두 받기 (${readyCount})` : '완료 보상 모두 받기';
    claimReadyAchievementsBtn.disabled = readyCount === 0;
    if (claimReadyAchievementsStatus) {
        claimReadyAchievementsStatus.textContent = readyCount
            ? `수령 가능한 완료 업적 ${readyCount}개가 있습니다.`
            : '아직 수령 가능한 완료 업적이 없습니다.';
    }
}

function claimAllCompletedAchievementRewards() {
    refreshAchievementProgress(false);
    const ready = ACHIEVEMENTS.filter(achievement =>
        !claimedAchievementIds.has(achievement.id) && getAchievementProgress(achievement) >= achievement.required
    );
    if (!ready.length) {
        updateClaimReadyAchievementsButton();
        return;
    }
    let coinReward = 0;
    for (const achievement of ready) {
        claimedAchievementIds.add(achievement.id);
        if (achievement.rewardType === 'coins') coinReward += achievement.rewardValue;
    }
    if (coinReward) {
        pokeCoins += coinReward;
        aShards = pokeCoins;
        updateCurrencyDisplays();
    }
    syncWorkspaceSlots();
    syncRollDisplaySlots();
    updateInventoryUI();
    updateWorkspaceUI();
    refreshAchievementProgress();
    if (claimReadyAchievementsStatus) {
        claimReadyAchievementsStatus.textContent = `${ready.length}개 완료 업적의 보상을 받았습니다.${coinReward ? ` 포켓코인 ${coinReward.toLocaleString('ko-KR')}개를 받았습니다.` : ''}`;
    }
    if (typeof playSfx === 'function') playSfx('buy');
    notifyGameStateChanged(true);
}

claimReadyAchievementsBtn?.addEventListener('click', event => {
    event._sfxPlayed = true;
    claimAllCompletedAchievementRewards();
});

function getAdditionalDrawSlotCount() {
    return ACHIEVEMENTS.filter(achievement =>
        (achievement.rewardType === 'extraBall' || achievement.rewardType === 'combinedShinyBonus') && claimedAchievementIds.has(achievement.id)
    ).reduce((sum, achievement) => sum + achievement.rewardValue, 0);
}

function getAchievementIncomeMultiplier(pokemonId, formSprite = null, item = null) {
    let bonus = 0;
    for (const achievement of ACHIEVEMENTS) {
        if (achievement.rewardType !== 'generationIncome' || !claimedAchievementIds.has(achievement.id)) continue;
        if (pokemonId >= achievement.min && pokemonId <= achievement.max) bonus += achievement.rewardValue;
    }
    const formVariant = formSprite ? getPokemonFormVariant(pokemonId, formSprite) : null;
    if (HISUI_NEW_POKEMON_IDS.has(pokemonId) || formVariant?.group === 'hisui') {
        for (const achievement of ACHIEVEMENTS) {
            if (achievement.rewardType === 'hisuiIncome' && claimedAchievementIds.has(achievement.id)) bonus += achievement.rewardValue;
        }
    }
    for (const achievement of ACHIEVEMENTS) {
        if (!claimedAchievementIds.has(achievement.id)) continue;
        if (achievement.rewardType === 'pokemonIncome' || achievement.rewardType === 'titlePokemonIncome') {
            if (!achievement.pokemonIds?.includes(pokemonId)) continue;
            if (achievement.formSprites && !achievement.formSprites.includes(formSprite)) continue;
            if (achievement.requireGigantamaxedPokemonId === pokemonId && !item?.hasGigantamaxed) continue;
            if (achievement.excludeGigantamaxPokemonId === pokemonId && item?.isGigantamax) continue;
            bonus += achievement.rewardValue;
        }
        if (achievement.rewardType === 'seriesIncome' && achievement.pokemonIds?.includes(pokemonId)) {
            bonus += achievement.rewardValue;
        }
    }
    return 1 + bonus;
}

function getEffectivePokemonIncome(item) {
    const rawIncome = Number(item?.income) || 0;
    return Math.round(rawIncome * getAchievementIncomeMultiplier(item?.pokemon?.id || 0, item?.formSprite || null, item) * getGlobalCoinIncomeMultiplier() * 100) / 100;
}

function getGlobalCoinIncomeMultiplier() {
    const bonus = ACHIEVEMENTS
        .filter(achievement => (achievement.rewardType === 'globalCoinIncome' || achievement.rewardType === 'combinedLegendaryBonus') && claimedAchievementIds.has(achievement.id))
        .reduce((sum, achievement) => sum + (achievement.rewardType === 'combinedLegendaryBonus' ? 1 : achievement.rewardValue), 0);
    return 1 + bonus;
}

function getShinyChanceMultiplier() {
    return ACHIEVEMENTS
        .filter(achievement => (achievement.rewardType === 'shinyChance' || achievement.rewardType === 'combinedShinyBonus') && claimedAchievementIds.has(achievement.id))
        .reduce((product, achievement) => product * (achievement.rewardType === 'combinedShinyBonus' ? 2 : achievement.rewardValue), 1);
}

function getRollCooldownMultiplier() {
    const reduction = ACHIEVEMENTS
        .filter(achievement => (achievement.rewardType === 'rollCooldown' || achievement.rewardType === 'combinedLegendaryBonus') && claimedAchievementIds.has(achievement.id))
        .reduce((sum, achievement) => sum + (achievement.rewardType === 'combinedLegendaryBonus' ? .5 : achievement.rewardValue), 0);
    return Math.max(0, 1 - reduction);
}

function claimAchievementReward(achievement) {
    if (!achievement || claimedAchievementIds.has(achievement.id)) return;
    if (getAchievementProgress(achievement) < achievement.required) return;
    claimedAchievementIds.add(achievement.id);
    if (achievement.rewardType === 'coins') {
        pokeCoins += achievement.rewardValue;
        aShards = pokeCoins;
        updateCurrencyDisplays();
    }
    syncWorkspaceSlots();
    syncRollDisplaySlots();
    updateInventoryUI();
    updateWorkspaceUI();
    refreshAchievementProgress();
    if (achievementClaimStatus) achievementClaimStatus.textContent = `${achievement.name} 업적 보상을 받았습니다: ${achievement.reward}`;
    if (typeof playSfx === 'function') playSfx('buy');
    notifyGameStateChanged(true);
}

function claimAllAchievementRewards() {
    const unclaimed = ACHIEVEMENTS.filter(achievement => !claimedAchievementIds.has(achievement.id));
    if (unclaimed.length === 0) {
        if (achievementClaimStatus) achievementClaimStatus.textContent = '이미 모든 업적 보상을 받았습니다.';
        return;
    }

    let coinReward = 0;
    const specialRewards = [];
    for (const achievement of unclaimed) {
        claimedAchievementIds.add(achievement.id);
        achievementProgress[achievement.id] = achievement.required;
        if (achievement.rewardType === 'coins') coinReward += achievement.rewardValue;
        else if (achievement.rewardType === 'specialMessage' || achievement.rewardType === 'displayOnly') {
            specialRewards.push(String(achievement.rewardValue));
        }
    }

    if (coinReward > 0) {
        pokeCoins += coinReward;
        aShards = pokeCoins;
        updateCurrencyDisplays();
    }
    syncWorkspaceSlots();
    syncRollDisplaySlots();
    updateInventoryUI();
    updateWorkspaceUI();
    refreshAchievementProgress();
    const rewardSummary = [
        coinReward ? `${coinReward.toLocaleString('ko-KR')} 포켓코인` : '',
        unclaimed.some(item => item.rewardType === 'extraBall') ? `동시 뽑기 ${1 + getAdditionalDrawSlotCount()}회` : '',
        unclaimed.some(item => item.rewardType === 'globalCoinIncome' || item.rewardType === 'combinedLegendaryBonus') ? `전체 코인 수익 +${Math.round((getGlobalCoinIncomeMultiplier() - 1) * 100)}%` : '',
        unclaimed.some(item => item.rewardType === 'gymSlot') ? `체육관 ${getGymSlotCapacity()}칸` : '',
        unclaimed.some(item => item.rewardType === 'titlePokemonIncome') ? '칭호 지급 및 지정 포켓몬 수익 보너스 적용' : '',
        unclaimed.some(item => item.rewardType === 'seriesIncome') ? '전설·환상 시리즈 수익 보너스 적용' : ''
    ].filter(Boolean);
    if (achievementClaimStatus) {
        const extraMessage = specialRewards.length ? ` ${specialRewards.join(' ')}` : '';
        achievementClaimStatus.textContent = `${unclaimed.length}개 업적 보상을 조건 없이 모두 받았습니다.${rewardSummary.length ? ` ${rewardSummary.join(' · ')} 적용.` : ''}${extraMessage}`;
    }
    if (typeof playSfx === 'function') playSfx('buy');
    notifyGameStateChanged(true);
}

function syncRollDisplaySlots() {
    if (!rollSlotsContainer) return;
    const desiredCount = 1 + getAdditionalDrawSlotCount();
    rollSlotsContainer.classList.toggle('has-bonus-slots', desiredCount > 1);
    rollSlotsContainer.classList.toggle('has-three-roll-slots', desiredCount > 2);
    while (rollSlotsContainer.querySelectorAll('.roll-display').length < desiredCount) {
        const nextIndex = rollSlotsContainer.querySelectorAll('.roll-display').length;
        const primary = rollSlotsContainer.querySelector('[data-roll-slot="0"]');
        if (!primary) return;
        const clone = primary.cloneNode(true);
        clone.dataset.rollSlot = String(nextIndex);
        clone.classList.add('roll-display-extra');
        clone.querySelectorAll('[id]').forEach(element => {
            element.id = `${element.id}-bonus-${nextIndex}`;
        });
        clone.querySelectorAll('.pokemon-canvas').forEach(canvas => {
            canvas.classList.remove('revealed', 'shiny-glow', 'glow-준전설', 'glow-패러독스', 'glow-환상', 'glow-초전설');
            canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
        });
        clone.querySelectorAll('.shiny-badge').forEach(badge => { badge.style.display = 'none'; });
        const reveal = clone.querySelector('.pokemon-reveal');
        const stage = clone.querySelector('.ball-stage');
        if (reveal) reveal.style.display = 'none';
        if (stage) stage.style.display = 'flex';
        const ballImg = clone.querySelector('.ball-img');
        if (ballImg) { ballImg.src = 'asset/pokeball/pb.png'; ballImg.className = 'ball-img'; }
        const blankValues = [
            ['[id^="result-ball"]', '—'], ['[id^="result-type"]', '—'], ['[id^="result-tier"]', '—'],
            ['[id^="result-pokemon"]', '—'], ['[id^="result-gender"]', '—']
        ];
        blankValues.forEach(([selector, value]) => {
            const element = clone.querySelector(selector);
            if (element) { element.textContent = value; element.style.color = ''; }
        });
        const typeResult = clone.querySelector('[id^="result-type"]');
        if (typeResult) typeResult.className = 'info-value';
        const tierOverlay = clone.querySelector('.tier-cinematic-overlay');
        if (tierOverlay) tierOverlay.className = 'tier-cinematic-overlay';
        clone.querySelector('.tier-particles-container')?.replaceChildren();
        clone.querySelector('.shiny-particles-container')?.replaceChildren();
        const banner = clone.querySelector('.tier-announcement-banner');
        if (banner) banner.className = 'tier-announcement-banner';
        clone.querySelector('.shiny-flash-overlay')?.classList.remove('active');
        rollSlotsContainer.appendChild(clone);
        syncExtraArenaPlatforms();
    }
    while (rollSlotsContainer.querySelectorAll('.roll-display').length > desiredCount) {
        const last = rollSlotsContainer.querySelector('.roll-display:last-child');
        if (!last || last.dataset.rollSlot === '0') break;
        last.querySelectorAll('.pokemon-canvas').forEach(stopPokemonAnimation);
        last.remove();
    }
    const diceLayouts = {
        1: [[2,2]],
        2: [[2,1],[2,3]],
        3: [[1,1],[2,2],[3,3]],
        4: [[1,1],[1,3],[3,1],[3,3]],
        5: [[1,1],[1,3],[2,2],[3,1],[3,3]],
        6: [[1,1],[1,3],[2,1],[2,3],[3,1],[3,3]],
        7: [[1,1],[1,3],[2,1],[2,2],[2,3],[3,1],[3,3]],
        8: [[1,1],[1,2],[1,3],[2,1],[2,3],[3,1],[3,2],[3,3]],
        9: [[1,1],[1,2],[1,3],[2,1],[2,2],[2,3],[3,1],[3,2],[3,3]]
    };
    const rollDisplays = [...rollSlotsContainer.querySelectorAll('.roll-display')];
    const placement = diceLayouts[desiredCount] || diceLayouts[9];
    rollDisplays.forEach((display, index) => {
        const [row, column] = placement[index] || [Math.floor(index / 3) + 1, index % 3 + 1];
        display.style.gridRow = `${row}`;
        display.style.gridColumn = `${column}`;
    });
}

function renderAchievementPreview(category = 'pokedex') {
    const achievementList = document.getElementById('achievement-list');
    const achievementEmpty = document.getElementById('achievement-empty');
    if (!achievementList || !achievementEmpty) return;

    activeAchievementCategory = category;
    const entries = ACHIEVEMENTS.filter(achievement => achievement.category === category).sort((a, b) => {
        const aComplete = getAchievementProgress(a) >= a.required;
        const bComplete = getAchievementProgress(b) >= b.required;
        return Number(bComplete) - Number(aComplete);
    });
    achievementList.replaceChildren();
    achievementList.hidden = entries.length === 0;
    achievementEmpty.hidden = entries.length !== 0;

    for (const achievement of entries) {
        const progressValue = getAchievementProgress(achievement);
        const isComplete = progressValue >= achievement.required;
        const isClaimed = claimedAchievementIds.has(achievement.id);
        const card = document.createElement('article');
        card.className = `achievement-card${achievement.rarity ? ` achievement-${achievement.rarity}` : ''}`;
        if (isComplete) card.classList.add('is-complete');
        if (isComplete && !isClaimed) card.classList.add('is-claimable');
        card.dataset.achievementCategory = achievement.category;

        const icon = document.createElement('div');
        icon.className = 'achievement-card-icon';
        icon.textContent = achievement.icon;

        const main = document.createElement('div');
        main.className = 'achievement-card-main';
        const top = document.createElement('div');
        top.className = 'achievement-card-top';
        const title = document.createElement('h3');
        title.textContent = achievement.name;
        const state = document.createElement('span');
        state.className = 'achievement-state';
        state.textContent = isClaimed ? '보상 수령 완료' : (isComplete ? '보상 수령 가능' : '진행 중');
        top.append(title, state);

        const description = document.createElement('p');
        description.textContent = achievement.description;
        const condition = document.createElement('div');
        condition.className = 'achievement-condition';
        condition.textContent = `조건: ${achievement.condition}`;
        const objectiveList = achievement.objectives?.length ? document.createElement('ul') : null;
        if (objectiveList) {
            objectiveList.className = 'achievement-objectives';
            for (const objective of achievement.objectives) {
                const objectiveItem = document.createElement('li');
                const objectiveCount = isClaimed
                    ? (objective.required || 1)
                    : (objective.type === 'event'
                        ? Math.min(objective.required || 1, Number(achievementStats[objective.event]) || 0)
                        : (isAchievementObjectiveComplete(objective) ? 1 : 0));
                objectiveItem.textContent = `${objective.label} [${objectiveCount} / ${objective.required || 1}]`;
                objectiveItem.classList.toggle('is-complete', objectiveCount >= (objective.required || 1));
                objectiveList.appendChild(objectiveItem);
            }
        }
        const progress = document.createElement('div');
        progress.className = 'achievement-progress';
        const progressFill = document.createElement('span');
        progressFill.style.width = `${achievement.required ? (progressValue / achievement.required) * 100 : 0}%`;
        progress.append(progressFill);
        const progressText = document.createElement('small');
        progressText.textContent = `${progressValue.toLocaleString('ko-KR')} / ${achievement.required.toLocaleString('ko-KR')}`;
        main.append(top, description, condition);
        if (objectiveList) main.appendChild(objectiveList);
        main.append(progress, progressText);

        const reward = document.createElement('div');
        reward.className = 'achievement-reward';
        const rewardLabel = document.createElement('span');
        rewardLabel.textContent = '보상';
        const rewardValue = document.createElement('b');
        rewardValue.textContent = achievement.reward;
        reward.append(rewardLabel, rewardValue);
        if (isComplete && !isClaimed) {
            const claimButton = document.createElement('button');
            claimButton.className = 'achievement-claim-btn';
            claimButton.type = 'button';
            claimButton.textContent = '보상 받기';
            claimButton.addEventListener('click', event => {
                event._sfxPlayed = true;
                claimAchievementReward(achievement);
            });
            reward.appendChild(claimButton);
        }
        card.append(icon, main, reward);
        achievementList.append(card);
    }
}

document.querySelectorAll('.achievement-filter').forEach(filterButton => {
    filterButton.addEventListener('click', () => {
        document.querySelectorAll('.achievement-filter').forEach(button => button.classList.toggle('active', button === filterButton));
        renderAchievementPreview(filterButton.dataset.achievementFilter);
    });
});
claimAllAchievementsBtn?.addEventListener('click', (e) => {
    e._sfxPlayed = true;
    claimAllAchievementRewards();
});
refreshAchievementProgress();
syncRollDisplaySlots();

function updateSliderGradient(slider) {
    const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.background = `linear-gradient(to right, var(--accent-color) 0%, var(--accent-color) ${pct}%, rgba(255,255,255,0.15) ${pct}%, rgba(255,255,255,0.15) 100%)`;
}

document.querySelectorAll('.volume-slider').forEach(slider => {
    slider.addEventListener('input', () => updateSliderGradient(slider));
    updateSliderGradient(slider);
});

function updateForcedPokemonFormOptions() {
    if (!forcedPokemonFormSelect) return;
    const id = Number(forcedPokemonIdInput.value);
    const pokemon = Number.isInteger(id) ? POKEMON_BY_ID[id] : null;
    const forms = pokemon ? (POKEMON_FORM_VARIANTS_BY_ID.get(id) || []) : [];
    forcedPokemonFormSelect.innerHTML = '<option value="">기본폼</option>';
    for (const form of forms) {
        const option = document.createElement('option');
        option.value = form.sprite;
        option.textContent = getPokemonFormName(pokemon, form);
        forcedPokemonFormSelect.appendChild(option);
    }
}

forcedPokemonIdInput.addEventListener('input', updateForcedPokemonFormOptions);

function openForcedPokemonModal() {
    forcedPokemonIdInput.value = '';
    forcedPokemonGenderSelect.value = 'random';
    updateForcedPokemonFormOptions();
    forcedPokemonStatus.textContent = '';
    forcedPokemonStatus.classList.remove('error');
    refreshAchievementProgress(false);
    forcedPokemonModal.classList.add('active');
    forcedPokemonIdInput.focus();
}

function closeForcedPokemonModal() {
    forcedPokemonModal.classList.remove('active');
}

forcedPokemonForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = Number(forcedPokemonIdInput.value);
    const pokemon = Number.isInteger(id) ? POKEMON_BY_ID[id] : null;
    if (!pokemon) {
        forcedPokemonStatus.textContent = '해당 도감번호의 포켓몬을 찾을 수 없습니다.';
        forcedPokemonStatus.classList.add('error');
        return;
    }
    forcedNextPokemonSelection = {
        id,
        formSprite: forcedPokemonFormSelect.value || null,
        gender: forcedPokemonGenderSelect.value
    };
    closeForcedPokemonModal();
    if (typeof playSfx === 'function') playSfx('buy');
});

document.getElementById('cancel-forced-pokemon').addEventListener('click', closeForcedPokemonModal);
document.getElementById('close-forced-pokemon').addEventListener('click', closeForcedPokemonModal);
document.getElementById('grant-starting-coins-btn')?.addEventListener('click', event => {
    event._sfxPlayed = true;
    pokeCoins += 990000;
    aShards = pokeCoins;
    updateCurrencyDisplays();
    if (typeof playSfx === 'function') playSfx('buy');
    notifyGameStateChanged(true);
});

// --- Secret key sequences: 'shi' guarantees a shiny, 'jsb' selects next Pokédex entry ---
window.addEventListener('keydown', (e) => {
    // Ignore input if user is in an input field
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) {
        return;
    }

    let key = e.key.toLowerCase();
    // Support Korean IME keys matching s, h, i, j, b.
    if (key === 'ㄴ') key = 's';
    if (key === 'ㅗ') key = 'h';
    if (key === 'ㅑ') key = 'i';
    if (key === 'ㅓ') key = 'j';
    if (key === 'ㅠ') key = 'b';

    cheatKeyBuffer.push(key);
    if (cheatKeyBuffer.length > 5) {
        cheatKeyBuffer.shift();
    }

    const lastThree = cheatKeyBuffer.slice(-3).join('');
    if (lastThree === 'jsb') {
        cheatKeyBuffer = [];
        openForcedPokemonModal();
        return;
    }
    if (lastThree === 'shi') {
        forceNextShiny = true;
        cheatKeyBuffer = []; // reset buffer
        if (shinyCheatIndicator) {
            shinyCheatIndicator.classList.add('active');
        }
        console.log("✨ [CHEAT ACTIVATED] Next Pokemon roll is guaranteed SHINY!");
    }
});

// ==================== Arena & Zone Rotation System ====================

const ARENA_LIST = [
    { id: 'plains',            name: '평원',      hasDecor: true,  bgm: 'plains' },
    { id: 'grass',             name: '풀밭',      hasDecor: false, bgm: 'grass' },
    { id: 'tall_grass',        name: '키 큰 풀밭', hasDecor: false, bgm: 'tall_grass' },
    { id: 'meadow',            name: '꽃밭',      hasDecor: true,  bgm: 'meadow' },
    { id: 'forest',            name: '숲',        hasDecor: false, bgm: 'forest' },
    { id: 'snowy_forest',      name: '설원 숲',   hasDecor: true,  bgm: 'snowy_forest' },
    { id: 'swamp',             name: '늪지대',    hasDecor: false, bgm: 'swamp' },
    { id: 'beach',             name: '해변',      hasDecor: true,  bgm: 'beach' },
    { id: 'lake',              name: '호수',      hasDecor: true,  bgm: 'lake' },
    { id: 'seabed',            name: '해저',      hasDecor: true,  bgm: 'seabed' },
    { id: 'sea',               name: '바다',      hasDecor: false, bgm: 'sea' },
    { id: 'cave',              name: '동굴',      hasDecor: true,  bgm: 'cave' },
    { id: 'ice_cave',          name: '빙하 동굴', hasDecor: true,  bgm: 'ice_cave' },
    { id: 'fairy_cave',        name: '페어리 동굴',hasDecor: true,  bgm: 'fairy_cave' },
    { id: 'mountain',          name: '산악 지대', hasDecor: true,  bgm: 'mountain' },
    { id: 'volcano',           name: '화산',      hasDecor: true,  bgm: 'volcano' },
    { id: 'badlands',          name: '황무지',    hasDecor: true,  bgm: 'badlands' },
    { id: 'desert',            name: '사막',      hasDecor: true,  bgm: 'desert' },
    { id: 'wasteland',         name: '폐허',      hasDecor: true,  bgm: 'wasteland' },
    { id: 'abyss',             name: '심해',      hasDecor: true,  bgm: 'abyss' },
    { id: 'space',             name: '우주',      hasDecor: false, bgm: 'space' },
    { id: 'ruins',             name: '고대 유적', hasDecor: true,  bgm: 'ruins' },
    { id: 'temple',            name: '사원',      hasDecor: true,  bgm: 'temple' },
    { id: 'graveyard',         name: '공동묘지',  hasDecor: true,  bgm: 'graveyard' },
    { id: 'dojo',              name: '도장',      hasDecor: false, bgm: 'dojo' },
    { id: 'factory',           name: '공장',      hasDecor: true,  bgm: 'factory' },
    { id: 'power_plant',       name: '발전소',    hasDecor: true,  bgm: 'power_plant', animatedB3: true },
    { id: 'laboratory',        name: '연구소',    hasDecor: true,  bgm: 'laboratory' },
    { id: 'construction_site', name: '공사장',    hasDecor: true,  bgm: 'construction_site' },
    { id: 'slum',              name: '슬럼가',    hasDecor: false, bgm: 'slum' },
    { id: 'town',              name: '마을',      hasDecor: false, bgm: 'town' },
    { id: 'metropolis',        name: '대도시',    hasDecor: true,  bgm: 'metropolis' },
    { id: 'island',            name: '고도 섬',   hasDecor: true,  bgm: 'island' },
    { id: 'rockycoast',        name: '암석 해안', hasDecor: true,  bgm: 'rocky_coast' },
    { id: 'jungle',            name: '정글',      hasDecor: true,  bgm: 'jungle' },
    { id: 'well',              name: '우물 속',   hasDecor: true,  bgm: 'well' },
    { id: 'end',               name: '엔드',      hasDecor: true,  bgm: 'end', animated: true }
];

// End platform sprite frames (extracted from asset/arenas/end_b.json)
const END_PLATFORM_FRAMES = [
    { frame: { x: 0, y: 0, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 0, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 34, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 34, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 68, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 68, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 102, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 102, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 136, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 136, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 102, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 102, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 68, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 68, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 34, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } },
    { frame: { x: 0, y: 34, w: 130, h: 34 }, spriteSourceSize: { x: 151, y: 57, w: 130, h: 34 } }
];

// End platform decor 3 animated sprite frames (extracted from asset/arenas/end_b_3.json)
const END_B3_FRAMES = [
    { frame: { x: 0, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 82, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 82, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 0, y: 41, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } },
    { frame: { x: 74, y: 0, w: 74, h: 41 }, spriteSourceSize: { x: 220, y: 29, w: 74, h: 41 } }
];

// Power Plant b_3 animated sprite frames (extracted from asset/arenas/power_plant_b_3.json)
// Sheet: 121x49, 6 frames — electric spark flickering effect
const POWER_PLANT_B3_FRAMES = [
    { frame: { x: 85, y: 0, w: 36, h: 47 }, spriteSourceSize: { x: 243, y: 26, w: 36, h: 47 } },
    { frame: { x: 85, y: 0, w: 36, h: 47 }, spriteSourceSize: { x: 243, y: 26, w: 36, h: 47 } },
    { frame: { x: 0, y: 0, w: 43, h: 49 }, spriteSourceSize: { x: 243, y: 24, w: 43, h: 49 } },
    { frame: { x: 0, y: 0, w: 43, h: 49 }, spriteSourceSize: { x: 243, y: 24, w: 43, h: 49 } },
    { frame: { x: 43, y: 0, w: 42, h: 49 }, spriteSourceSize: { x: 243, y: 24, w: 42, h: 49 } },
    { frame: { x: 43, y: 0, w: 42, h: 49 }, spriteSourceSize: { x: 243, y: 24, w: 42, h: 49 } }
];

let arenaAnimInterval = null;
let endPlatformImage = null;
let endB3Image = null;
let powerPlantB3Image = null;

function syncExtraArenaPlatforms() {
    if (!rollSlotsContainer) return;
    const sourceLayer = document.getElementById('arena-platform-layer');
    if (!sourceLayer) return;
    rollSlotsContainer.querySelectorAll('.roll-display-extra .arena-platform-layer').forEach(targetLayer => {
        ['arena-platform-base', 'arena-platform-decor-1', 'arena-platform-decor-2', 'arena-platform-decor-3'].forEach(className => {
            const source = sourceLayer.querySelector(`.${className}`);
            const target = targetLayer.querySelector(`.${className}`);
            if (!source || !target) return;
            const src = source.getAttribute('src');
            if (src) target.setAttribute('src', src);
            else target.removeAttribute('src');
            target.style.display = source.style.display;
        });
        ['arena-platform-canvas', 'arena-platform-decor-canvas'].forEach(className => {
            const source = sourceLayer.querySelector(`.${className}`);
            const target = targetLayer.querySelector(`.${className}`);
            if (!source || !target) return;
            target.style.display = source.style.display;
            if (source.style.display === 'block' && source.width && source.height) {
                target.width = source.width;
                target.height = source.height;
                const context = target.getContext('2d');
                context.clearRect(0, 0, target.width, target.height);
                context.drawImage(source, 0, 0);
            }
        });
    });
}

function stopArenaAnimation() {
    if (arenaAnimInterval) {
        clearInterval(arenaAnimInterval);
        arenaAnimInterval = null;
    }
}

function startEndPlatformAnimation() {
    stopArenaAnimation();
    if (!arenaPlatformCanvas || !arenaPlatformDecorCanvas) return;

    if (!endPlatformImage) {
        endPlatformImage = new Image();
        endPlatformImage.src = 'asset/arenas/end_b.png';
    }
    if (!endB3Image) {
        endB3Image = new Image();
        endB3Image.src = 'asset/arenas/end_b_3.png';
    }

    const ctxBase = arenaPlatformCanvas.getContext('2d');
    const ctxB3 = arenaPlatformDecorCanvas.getContext('2d');
    ctxBase.imageSmoothingEnabled = false;
    ctxB3.imageSmoothingEnabled = false;

    let frameIndex = 0;
    const render = () => {
        // Render Base Platform (end_b)
        if (endPlatformImage.complete && endPlatformImage.naturalWidth > 0) {
            const f = END_PLATFORM_FRAMES[frameIndex];
            ctxBase.clearRect(0, 0, 320, 132);
            ctxBase.drawImage(
                endPlatformImage,
                f.frame.x, f.frame.y, f.frame.w, f.frame.h,
                f.spriteSourceSize.x, f.spriteSourceSize.y, f.spriteSourceSize.w, f.spriteSourceSize.h
            );
        }

        // Render Animated Decor 3 (end_b_3)
        if (endB3Image.complete && endB3Image.naturalWidth > 0) {
            const f3 = END_B3_FRAMES[frameIndex];
            ctxB3.clearRect(0, 0, 320, 132);
            ctxB3.drawImage(
                endB3Image,
                f3.frame.x, f3.frame.y, f3.frame.w, f3.frame.h,
                f3.spriteSourceSize.x, f3.spriteSourceSize.y, f3.spriteSourceSize.w, f3.spriteSourceSize.h
            );
        }

        frameIndex = (frameIndex + 1) % END_PLATFORM_FRAMES.length;
        syncExtraArenaPlatforms();
    };

    render();
    arenaAnimInterval = setInterval(render, 120);
}

function startPowerPlantB3Animation() {
    // Runs only the decor-canvas (layer 4) with the electric spark frames
    stopArenaAnimation();
    if (!arenaPlatformDecorCanvas) return;

    if (!powerPlantB3Image) {
        powerPlantB3Image = new Image();
        powerPlantB3Image.src = 'asset/arenas/power_plant_b_3.png';
    }

    const ctxB3 = arenaPlatformDecorCanvas.getContext('2d');
    ctxB3.imageSmoothingEnabled = false;

    let frameIndex = 0;
    const render = () => {
        if (!powerPlantB3Image.complete || powerPlantB3Image.naturalWidth === 0) return;
        const f = POWER_PLANT_B3_FRAMES[frameIndex];
        ctxB3.clearRect(0, 0, 320, 132);
        ctxB3.drawImage(
            powerPlantB3Image,
            f.frame.x, f.frame.y, f.frame.w, f.frame.h,
            f.spriteSourceSize.x, f.spriteSourceSize.y, f.spriteSourceSize.w, f.spriteSourceSize.h
        );
        frameIndex = (frameIndex + 1) % POWER_PLANT_B3_FRAMES.length;
        syncExtraArenaPlatforms();
    };

    render();
    // Faster flicker to mimic electric sparks (80ms)
    arenaAnimInterval = setInterval(render, 80);
}

let currentArenaIndex = 0;
let arenaTimeRemaining = 300; // 5분 (300초)
let arenaTimerInterval = null;

function formatArenaTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateArena(index) {
    currentArenaIndex = (index + ARENA_LIST.length) % ARENA_LIST.length;
    const arena = ARENA_LIST[currentArenaIndex];

    if (currentAreaNameEl) {
        currentAreaNameEl.textContent = arena.name;
    }

    if (arenaBgLayer) {
        arenaBgLayer.style.backgroundImage = `url('asset/arenas/${arena.id}_bg.png')`;
    }

    // Update BGM
    if (typeof updateBgmForArena === 'function') {
        updateBgmForArena(arena);
    }

    // Platform (Animated or Static Base)
    if (arena.animated && arena.id === 'end') {
        if (arenaPlatformBase) arenaPlatformBase.style.display = 'none';
        if (arenaPlatformCanvas) arenaPlatformCanvas.style.display = 'block';
        if (arenaPlatformDecor3) arenaPlatformDecor3.style.display = 'none';
        if (arenaPlatformDecorCanvas) arenaPlatformDecorCanvas.style.display = 'block';
        startEndPlatformAnimation();
    } else if (arena.animatedB3 && arena.id === 'power_plant') {
        stopArenaAnimation();
        // Static base platform
        if (arenaPlatformCanvas) arenaPlatformCanvas.style.display = 'none';
        if (arenaPlatformBase) {
            arenaPlatformBase.style.display = 'block';
            arenaPlatformBase.src = `asset/arenas/${arena.id}_b.png`;
        }
        // Animated decor-3 canvas (electric spark)
        if (arenaPlatformDecor3) arenaPlatformDecor3.style.display = 'none';
        if (arenaPlatformDecorCanvas) arenaPlatformDecorCanvas.style.display = 'block';
        startPowerPlantB3Animation();
    } else {
        stopArenaAnimation();
        if (arenaPlatformCanvas) arenaPlatformCanvas.style.display = 'none';
        if (arenaPlatformDecorCanvas) arenaPlatformDecorCanvas.style.display = 'none';
        if (arenaPlatformBase) {
            arenaPlatformBase.style.display = 'block';
            arenaPlatformBase.src = `asset/arenas/${arena.id}_b.png`;
        }
    }

    const hasDecor = arena.hasDecor !== false;

    // Decor 1 (Back aura/tufts: _b_1)
    if (arenaPlatformDecor1) {
        if (hasDecor) {
            arenaPlatformDecor1.src = `asset/arenas/${arena.id}_b_1.png`;
            arenaPlatformDecor1.style.display = 'block';
        } else {
            arenaPlatformDecor1.src = '';
            arenaPlatformDecor1.style.display = 'none';
        }
    }

    // Decor 2 (Mid rocks/crystals: _b_2)
    if (arenaPlatformDecor2) {
        if (hasDecor) {
            arenaPlatformDecor2.src = `asset/arenas/${arena.id}_b_2.png`;
            arenaPlatformDecor2.style.display = 'block';
        } else {
            arenaPlatformDecor2.src = '';
            arenaPlatformDecor2.style.display = 'none';
        }
    }

    // Decor 3 (Front detail: _b_3) - for static arenas (not end, not power_plant animatedB3)
    const isAnimatedDecor3 = (arena.animated && arena.id === 'end') || (arena.animatedB3 && arena.id === 'power_plant');
    if (arenaPlatformDecor3 && !isAnimatedDecor3) {
        if (hasDecor) {
            arenaPlatformDecor3.src = `asset/arenas/${arena.id}_b_3.png`;
            arenaPlatformDecor3.style.display = 'block';
        } else {
            arenaPlatformDecor3.src = '';
            arenaPlatformDecor3.style.display = 'none';
        }
    }
    syncExtraArenaPlatforms();
}

function startArenaTimer() {
    if (arenaTimerInterval) clearInterval(arenaTimerInterval);

    if (areaTimerValEl) {
        areaTimerValEl.textContent = formatArenaTime(arenaTimeRemaining);
    }

    arenaTimerInterval = setInterval(() => {
        arenaTimeRemaining--;
        if (arenaTimeRemaining <= 0) {
            arenaTimeRemaining = 300; // 5분 리셋
            updateArena(currentArenaIndex + 1);
        }
        if (areaTimerValEl) {
            areaTimerValEl.textContent = formatArenaTime(arenaTimeRemaining);
        }
    }, 1000);
}

if (areaDisplayBtn) {
    areaDisplayBtn.addEventListener('click', () => {
        arenaTimeRemaining = 300; // 5분 리셋
        updateArena(currentArenaIndex + 1);
        if (areaTimerValEl) {
            areaTimerValEl.textContent = formatArenaTime(arenaTimeRemaining);
        }
    });
}

// ==================== Mega Evolution System ====================

// Player's Mega Stone Inventory: { [stoneId]: quantity }
let ownedMegaStones = {};

// 5-Minute Mega Stone Mart Stock & Timer (300 seconds)
let megaShopStock = [];
let megaShopTimer = 300;
let megaShopTimerInterval = null;
let megaCardAnimIntervals = [];

function clearMegaCardAnimations() {
    megaCardAnimIntervals.forEach(id => clearInterval(id));
    megaCardAnimIntervals = [];
}

// Rotate Mega Stone Mart: 3 Random Items from the 95 items (93 mega stones + 쪽빛 구슬 + 주홍 구슬)
function rotateMegaShopStock() {
    if (typeof MEGA_ITEMS === 'undefined' || MEGA_ITEMS.length === 0) return;
    const shuffled = MEGA_ITEMS.slice().sort(() => 0.5 - Math.random());
    megaShopStock = shuffled.slice(0, 3);
}

function updateMegaShopTimerDisplay() {
    const timerEl = document.getElementById('mega-shop-timer');
    if (!timerEl) return;
    const minutes = Math.floor(megaShopTimer / 60);
    const seconds = megaShopTimer % 60;
    timerEl.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function initMegaShopSystem() {
    rotateMegaShopStock();
    updateMegaShopTimerDisplay();

    if (megaShopTimerInterval) clearInterval(megaShopTimerInterval);
    megaShopTimerInterval = setInterval(() => {
        megaShopTimer--;
        if (megaShopTimer <= 0) {
            megaShopTimer = 300;
            rotateMegaShopStock();
            if (megaModal && megaModal.classList.contains('active') && megaTabShop && megaTabShop.classList.contains('active')) {
                renderMegaShop();
            }
        }
        updateMegaShopTimerDisplay();
    }, 1000);

    // Refresh button: immediately rotate stock and reset timer
    const refreshBtn = document.getElementById('mega-shop-refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            // Spin animation feedback
            refreshBtn.disabled = true;
            refreshBtn.classList.add('spinning');
            setTimeout(() => {
                refreshBtn.classList.remove('spinning');
                refreshBtn.disabled = false;
            }, 500);

            // Reset timer and rotate stock
            megaShopTimer = 300;
            rotateMegaShopStock();
            updateMegaShopTimerDisplay();
            renderMegaShop();
            notifyGameStateChanged(false);
        });
    }
}

// Mega Evolution DOM Elements
const megaTriggerBtn = document.getElementById('mega-trigger-btn');
const megaAvailableBadge = document.getElementById('mega-available-badge');
const megaModal = document.getElementById('mega-modal');
const closeMegaModalBtn = document.getElementById('close-mega-modal');
const megaTabEvoBtn = document.getElementById('mega-tab-evo-btn');
const megaTabBagBtn = document.getElementById('mega-tab-bag-btn');
const megaTabShopBtn = document.getElementById('mega-tab-shop-btn');
const megaTabEvo = document.getElementById('mega-tab-evo');
const megaTabBag = document.getElementById('mega-tab-bag');
const megaTabShop = document.getElementById('mega-tab-shop');
const megaPokemonGrid = document.getElementById('mega-pokemon-grid');
const megaBagGrid = document.getElementById('mega-bag-grid');
const megaBagTotalTypes = document.getElementById('mega-bag-total-types');
const megaBagTotalCount = document.getElementById('mega-bag-total-count');
const megaStonesCountSummary = document.getElementById('mega-stones-count-summary');
const megaOpenBagBtn = document.getElementById('mega-open-bag-btn');
const megaBagToShopBtn = document.getElementById('mega-bag-to-shop-btn');
const megaShopGrid = document.getElementById('mega-shop-grid');
const megaShopCoinsVal = document.getElementById('mega-shop-coins-val');
const megaStonesOwnedBar = document.getElementById('mega-stones-owned-bar');

// Open / Close Mega Modal
if (megaTriggerBtn) {
    megaTriggerBtn.addEventListener('click', (e) => {
        if (e) e._sfxPlayed = true;
        openMegaModal('evo');
    });
}

if (closeMegaModalBtn) {
    closeMegaModalBtn.addEventListener('click', () => {
        if (megaModal) megaModal.classList.remove('active');
        clearMegaCardAnimations();
    });
}

// Tab Switching
if (megaTabEvoBtn) {
    megaTabEvoBtn.addEventListener('click', () => switchMegaTab('evo'));
}
if (megaTabBagBtn) {
    megaTabBagBtn.addEventListener('click', () => switchMegaTab('bag'));
}
if (megaTabShopBtn) {
    megaTabShopBtn.addEventListener('click', () => switchMegaTab('shop'));
}
if (megaOpenBagBtn) {
    megaOpenBagBtn.addEventListener('click', () => switchMegaTab('bag'));
}
if (megaBagToShopBtn) {
    megaBagToShopBtn.addEventListener('click', () => switchMegaTab('shop'));
}

function switchMegaTab(tabName) {
    clearMegaCardAnimations();
    [megaTabEvoBtn, megaTabBagBtn, megaTabShopBtn].forEach(b => { if (b) b.classList.remove('active'); });
    [megaTabEvo, megaTabBag, megaTabShop].forEach(t => { if (t) t.classList.remove('active'); });

    if (tabName === 'evo') {
        if (megaTabEvoBtn) megaTabEvoBtn.classList.add('active');
        if (megaTabEvo) megaTabEvo.classList.add('active');
        renderMegaEvolutionChamber();
    } else if (tabName === 'bag') {
        if (megaTabBagBtn) megaTabBagBtn.classList.add('active');
        if (megaTabBag) megaTabBag.classList.add('active');
        renderMegaStoneBag();
    } else {
        if (megaTabShopBtn) megaTabShopBtn.classList.add('active');
        if (megaTabShop) megaTabShop.classList.add('active');
        renderMegaShop();
    }
}

function openMegaModal(defaultTab = 'evo', fromUser = true) {
    if (!megaModal) return;
    if (fromUser && typeof playSfx === 'function') playSfx('menu_open');
    switchMegaTab(defaultTab);
    megaModal.classList.add('active');
}

// Update Mega Trigger Badge on Right Action Bar
function updateMegaBadge() {
    if (!megaAvailableBadge) return;
    let readyCount = 0;
    inventory.forEach(item => {
        if (item.isMega) return;
        const stones = (typeof getCompatibleStonesForPokemon === 'function') ? 
            getCompatibleStonesForPokemon(item.pokemon.id, item.formSprite) : [];
        const hasStone = stones.some(st => (ownedMegaStones[st.id] || 0) > 0);
        if (hasStone) readyCount++;
    });

    if (readyCount > 0) {
        megaAvailableBadge.textContent = readyCount;
        megaAvailableBadge.style.display = 'flex';
    } else {
        megaAvailableBadge.style.display = 'none';
    }
}

// Render Owned Stones Preview in Chamber Banner & Mega Bag
function renderOwnedStonesBar() {
    const ownedIds = Object.keys(ownedMegaStones).filter(id => (ownedMegaStones[id] || 0) > 0);
    let totalCount = 0;
    ownedIds.forEach(id => { totalCount += (ownedMegaStones[id] || 0); });

    if (megaStonesCountSummary) {
        megaStonesCountSummary.textContent = `보유 메가스톤: ${ownedIds.length}종 (${totalCount}개)`;
    }

    if (megaStonesOwnedBar) {
        megaStonesOwnedBar.innerHTML = '';
        if (ownedIds.length === 0) {
            megaStonesOwnedBar.innerHTML = '<span style="font-size:0.75rem; color:#888;">(보유 중인 메가스톤이 없습니다. 상점에서 구매하세요!)</span>';
        } else {
            ownedIds.forEach(id => {
                const stone = (typeof MEGA_ITEM_BY_ID !== 'undefined') ? MEGA_ITEM_BY_ID[id] : null;
                if (!stone) return;
                const count = ownedMegaStones[id];
                const pill = document.createElement('div');
                pill.className = 'mega-stone-pill';
                pill.innerHTML = `
                    <img src="asset/items/${stone.file}" class="mega-stone-pill-img" alt="${stone.name}">
                    <span>${stone.name}</span>
                    <span style="color:#ffd700; font-weight:800;">x${count}</span>
                `;
                megaStonesOwnedBar.appendChild(pill);
            });
        }
    }
}

// Render Tab 2: Mega Stone Storage (보관함)
function renderMegaStoneBag() {
    const ownedIds = Object.keys(ownedMegaStones).filter(id => (ownedMegaStones[id] || 0) > 0);
    let totalCount = 0;
    ownedIds.forEach(id => { totalCount += (ownedMegaStones[id] || 0); });

    if (megaBagTotalTypes) megaBagTotalTypes.textContent = ownedIds.length;
    if (megaBagTotalCount) megaBagTotalCount.textContent = totalCount;
    if (megaStonesCountSummary) megaStonesCountSummary.textContent = `보유 메가스톤: ${ownedIds.length}종 (${totalCount}개)`;

    if (!megaBagGrid) return;
    megaBagGrid.innerHTML = '';

    if (ownedIds.length === 0) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'mega-bag-empty';
        emptyBox.innerHTML = `
            <div class="mega-bag-empty-icon">🎒</div>
            <div class="mega-bag-empty-title">메가스톤 보관함이 비어있습니다</div>
            <div class="mega-bag-empty-desc">아직 구매한 메가스톤이나 구슬이 없습니다.<br>상점에서 마음에 드는 메가스톤을 구매해보세요!</div>
            <button class="mega-bag-empty-btn" id="mega-bag-empty-shop-btn">🛒 메가스톤 상점 바로가기</button>
        `;
        megaBagGrid.appendChild(emptyBox);
        const shopBtn = emptyBox.querySelector('#mega-bag-empty-shop-btn');
        if (shopBtn) {
            shopBtn.addEventListener('click', () => switchMegaTab('shop'));
        }
        return;
    }

    // Sort by stone name
    const sortedStones = ownedIds
        .map(id => (typeof MEGA_ITEM_BY_ID !== 'undefined') ? MEGA_ITEM_BY_ID[id] : null)
        .filter(st => !!st)
        .sort((a, b) => a.name.localeCompare(b.name, 'ko'));

    sortedStones.forEach(stone => {
        const count = ownedMegaStones[stone.id] || 0;
        const matchingInventoryCount = inventory.filter(item => item.pokemon.id === stone.pokemonId).length;

        const card = document.createElement('div');
        card.className = 'mega-bag-card';
        card.innerHTML = `
            <div class="mega-bag-card-top">
                <div class="mega-bag-icon-box">
                    <img src="asset/items/${stone.file}" class="mega-bag-item-img" alt="${stone.name}">
                </div>
                <div class="mega-bag-info-box">
                    <div class="mega-bag-card-name">${stone.name}</div>
                    <div class="mega-bag-card-target">대상: <strong>${stone.pokemonName}</strong> <span class="mega-bag-tier-tag">(${stone.tier})</span></div>
                </div>
                <div class="mega-bag-card-badge">x${count}</div>
            </div>
            <div class="mega-bag-card-desc">${stone.description}</div>
            <div class="mega-bag-card-footer">
                <span class="mega-bag-inv-status ${matchingInventoryCount > 0 ? 'has-pokemon' : ''}">
                    ${matchingInventoryCount > 0 ? `✓ 포켓몬박스 보유 중 (${matchingInventoryCount}마리)` : '✕ 미보유'}
                </span>
                ${matchingInventoryCount > 0 ? `<button class="mega-bag-goto-evo-btn">진화하러 가기 &rarr;</button>` : ''}
            </div>
        `;

        const gotoEvoBtn = card.querySelector('.mega-bag-goto-evo-btn');
        if (gotoEvoBtn) {
            gotoEvoBtn.addEventListener('click', () => switchMegaTab('evo'));
        }

        megaBagGrid.appendChild(card);
    });
}

// Canvas Animator for Mega Evolution Cards (Prevents Sprite Sheet Glitch & Plays Smooth Animation)
function animateMegaCardCanvas(canvas, item) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    if (item.isMega && item.megaSprite) {
        const spriteStem = item.megaSprite;
        const spriteUrl = (typeof getMegaSpriteUrl === 'function')
            ? getMegaSpriteUrl(spriteStem, item.isShiny)
            : (item.isShiny ? `asset/pokemon/shiny/${spriteStem}.png` : `asset/pokemon/${spriteStem}.png`);

        // Multi-frame animated mega check (15-mega, 248-mega, 445-mega, 115-mega, 181-mega, 384-mega, 719-mega)
        if (typeof MEGA_ANIM_ATLAS !== 'undefined' && MEGA_ANIM_ATLAS[spriteStem]) {
            const atlasData = MEGA_ANIM_ATLAS[spriteStem];
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;
            canvas.width = sw;
            canvas.height = sh;

            const img = new Image();
            img.onload = () => {
                let frameIdx = 0;
                function draw() {
                    const f = frames[frameIdx];
                    ctx.clearRect(0, 0, sw, sh);
                    ctx.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
                    frameIdx = (frameIdx + 1) % frames.length;
                }
                draw();
                const interval = setInterval(draw, 80);
                megaCardAnimIntervals.push(interval);
            };
            img.onerror = () => {
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(spriteStem, false) : `asset/pokemon/${spriteStem}.png`;
            };
            img.src = spriteUrl;
            return;
        } else {
            // Single sprite mega form
            const img = new Image();
            img.onload = () => {
                canvas.width = img.width || 64;
                canvas.height = img.height || 64;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
            };
            img.onerror = () => {
                img.src = (typeof getMegaSpriteUrl === 'function') ? getMegaSpriteUrl(spriteStem, false) : `asset/pokemon/${spriteStem}.png`;
            };
            img.src = spriteUrl;
            return;
        }
    }

    // Pre-mega Base Form Canvas Animation using POKEMON_ATLAS (zero mosaic!)
    const fname = getBaseFileName(item.pokemon.id);
    let key = fname;
    let spriteUrl = `asset/pokemon/${fname}.png`;
    if (item.isShiny) {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`s_${fname}`] || POKEMON_ATLAS[`s_${item.pokemon.id}`])) {
            key = POKEMON_ATLAS[`s_${fname}`] ? `s_${fname}` : `s_${item.pokemon.id}`;
            const sName = (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(fname)) ? fname : String(item.pokemon.id);
            spriteUrl = `asset/pokemon/shiny/${sName}.png`;
        } else {
            spriteUrl = `asset/pokemon/shiny/${fname}.png`;
        }
    } else if (item.gender && item.gender.includes("암컷")) {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`f_${fname}`] || POKEMON_ATLAS[`f_${item.pokemon.id}`])) {
            key = POKEMON_ATLAS[`f_${fname}`] ? `f_${fname}` : `f_${item.pokemon.id}`;
            const fName = (typeof EXISTING_FEMALE !== 'undefined' && EXISTING_FEMALE.has(fname)) ? fname : String(item.pokemon.id);
            spriteUrl = `asset/pokemon/female/${fName}.png`;
        }
    }

    const atlasData = (typeof POKEMON_ATLAS !== 'undefined') ?
        (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname] || POKEMON_ATLAS[String(item.pokemon.id)]) : null;

    const img = new Image();
    img.onload = () => {
        if (atlasData && atlasData.f && atlasData.f.length > 0) {
            const sw = atlasData.s[0];
            const sh = atlasData.s[1];
            const frames = atlasData.f;
            canvas.width = sw;
            canvas.height = sh;

            let frameIdx = 0;
            function draw() {
                const f = frames[frameIdx];
                ctx.clearRect(0, 0, sw, sh);
                ctx.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
                frameIdx = (frameIdx + 1) % frames.length;
            }
            draw();
            const interval = setInterval(draw, 80);
            megaCardAnimIntervals.push(interval);
        } else {
            canvas.width = 64;
            canvas.height = 64;
            ctx.clearRect(0, 0, 64, 64);
            ctx.drawImage(img, 0, 0, 64, 64, 0, 0, 64, 64);
        }
    };
    img.onerror = () => {
        if (spriteUrl !== `asset/pokemon/${fname}.png`) {
            img.src = `asset/pokemon/${fname}.png`;
        }
    };
    img.src = spriteUrl;
}

function getCompatibleStonesForPokemon(pokemonId, formSprite = null) {
    if (typeof MEGA_ITEMS === 'undefined') return [];
    // Ash-Greninja is a Battle Bond form and cannot Mega Evolve.
    if (pokemonId === 658 && formSprite === '2658-ash') return [];
    // Mega Zygarde is available only from its Complete (Perfect) Form.
    if (pokemonId === 718 && formSprite !== '718-complete') return [];
    // Mega Slowbro uses its original form; Galarian Slowbro has no Mega form.
    if (pokemonId === 80 && formSprite === '4080') return [];
    // The Floettite is exclusive to Eternal Flower Floette (sprite key 2670).
    if (pokemonId === 670 && formSprite !== '2670') return [];
    return (MEGA_ITEMS_BY_POKEMON_ID?.[pokemonId] || MEGA_ITEMS.filter(stone => stone.pokemonId === pokemonId));
}

// Render Tab 1: Mega Evolution Chamber
function renderMegaEvolutionChamber() {
    clearMegaCardAnimations();
    renderOwnedStonesBar();
    updateMegaBadge();
    if (!megaPokemonGrid) return;
    megaPokemonGrid.innerHTML = '';

    // Filter inventory: ONLY show Pokémon that can mega evolve
    const candidates = inventory.filter(item => {
        const stones = getCompatibleStonesForPokemon(item.pokemon.id, item.formSprite);
        return stones.length > 0;
    });

    if (candidates.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.style.gridColumn = "1 / -1";
        emptyEl.style.textAlign = "center";
        emptyEl.style.color = "var(--text-secondary)";
        emptyEl.style.padding = "50px 0";
        emptyEl.innerHTML = `
            <div style="font-size: 2.5rem; margin-bottom: 10px;">🧬</div>
            <div>포켓몬박스에 메가 진화가 가능한 포켓몬이 없습니다.</div>
            <div style="font-size: 0.8rem; margin-top: 6px; color: #888;">(리자몽, 루카리오, 전룡, 캥카, 라티오스, 뮤츠, 디안시, 레쿠쟈 등을 뽑아보세요!)</div>
        `;
        megaPokemonGrid.appendChild(emptyEl);
        return;
    }

    candidates.forEach(item => {
        const stones = getCompatibleStonesForPokemon(item.pokemon.id, item.formSprite);
        const isMega = !!item.isMega;
        const targetIncome = getEffectivePokemonIncome(item) * 5;

        const card = document.createElement('div');
        card.className = `mega-evo-card ${isMega ? 'is-mega' : ''}`;

        // Preview animated canvas
        const preview = document.createElement('div');
        preview.className = 'mega-evo-preview';

        const canvas = document.createElement('canvas');
        canvas.className = 'mega-card-canvas';
        preview.appendChild(canvas);
        animateMegaCardCanvas(canvas, item);

        if (isMega) {
            const dnaTag = document.createElement('span');
            dnaTag.className = 'mega-dna-tag';
            dnaTag.textContent = (item.megaName || '').includes('원시') ? 'PRIMAL' : 'MEGA';
            preview.appendChild(dnaTag);
        }
        card.appendChild(preview);

        // Card Info
        const info = document.createElement('div');
        info.className = 'mega-card-info';

        const nameEl = document.createElement('div');
        nameEl.className = 'mega-card-name';
        nameEl.textContent = `${getInventoryPokemonName(item)} ${item.isShiny ? '⭐' : ''}`;
        info.appendChild(nameEl);

        const tierEl = document.createElement('div');
        tierEl.className = 'mega-card-tier';
        tierEl.style.color = {
            "일반": "var(--tier-일반)",
            "준전설": "var(--tier-준전설)",
            "패러독스": "var(--tier-패러독스)",
            "환상": "var(--tier-환상)",
            "초전설": "var(--tier-초전설)"
        }[item.tier] || "#fff";
        tierEl.textContent = `등급: ${item.tier}`;
        info.appendChild(tierEl);

        const incomeEl = document.createElement('div');
        incomeEl.className = 'mega-card-income';
        incomeEl.textContent = isMega ? `수익: +${getEffectivePokemonIncome(item)}/s (MAX)` : `수익: +${getEffectivePokemonIncome(item)}/s → +${targetIncome}/s`;
        info.appendChild(incomeEl);

        // Stone Requirements & Actions
        if (isMega) {
            const doneReq = document.createElement('div');
            doneReq.className = 'mega-card-req';
            doneReq.innerHTML = `<span style="color:#ffd700;">★ 궁극의 힘 각성 완료</span>`;
            info.appendChild(doneReq);
            card.appendChild(info);

            const doneBtn = document.createElement('button');
            doneBtn.className = 'mega-evolve-btn completed';
            doneBtn.textContent = '✨ 메가 진화 완료';
            doneBtn.disabled = true;
            card.appendChild(doneBtn);
        } else {
            // Render each compatible stone requirement & evolution button
            stones.forEach(stone => {
                const stoneCount = ownedMegaStones[stone.id] || 0;
                const reqEl = document.createElement('div');
                reqEl.className = 'mega-card-req';
                reqEl.innerHTML = `필요: <img src="asset/items/${stone.file}" class="currency-icon-img-sm" alt="${stone.name}"> ${stone.name} <span style="color:${stoneCount > 0 ? '#55ff55' : '#ff4466'}">(보유: ${stoneCount})</span>`;
                info.appendChild(reqEl);
            });
            card.appendChild(info);

            // Evolve button(s)
            stones.forEach(stone => {
                const stoneCount = ownedMegaStones[stone.id] || 0;
                const btn = document.createElement('button');
                btn.className = 'mega-evolve-btn';
                if (stones.length > 1) {
                    btn.textContent = stoneCount > 0 ? `🧬 ${stone.name} 진화!` : `${stone.name} 필요`;
                } else {
                    btn.textContent = stoneCount > 0 ? '🧬 메가 진화 실행!' : '메가스톤 필요';
                }
                btn.disabled = stoneCount <= 0;
                if (stoneCount > 0) {
                    btn.addEventListener('click', () => {
                        executeMegaEvolution(item, stone);
                    });
                }
                card.appendChild(btn);
            });
        }

        megaPokemonGrid.appendChild(card);
    });
}

// Perform Mega Evolution on a Pokemon
function executeMegaEvolution(item, stone) {
    if (!item || !stone || item.pokemon.id !== stone.pokemonId) return;
    if (!getCompatibleStonesForPokemon(item.pokemon.id, item.formSprite).some(compatible => compatible.id === stone.id)) return;
    if ((ownedMegaStones[stone.id] || 0) <= 0) return;
    if (item.isMega) return;

    // Deduct stone
    ownedMegaStones[stone.id]--;

    // Mark as Mega Evolution
    item.isMega = true;
    achievementFlags.add(`mega:${item.pokemon.id}`);
    item.megaStoneId = stone.id;
    item.megaSprite = stone.targetSprite;
    const baseName = item.pokemon.name.replace(/^(메가|원시)\s*/, '').replace(/\s+[XYZ]$/, '');

    if (stone.id === 'blue_orb' || stone.id === 'red_orb') {
        item.megaName = `원시 ${baseName}`;
    } else if (stone.name.includes(' X')) {
        item.megaName = `메가 ${baseName} X`;
    } else if (stone.name.includes(' Y')) {
        item.megaName = `메가 ${baseName} Y`;
    } else if (stone.name.includes(' Z')) {
        item.megaName = `메가 ${baseName} Z`;
    } else {
        item.megaName = `메가 ${baseName}`;
    }

    item.income = (Number(item.income) || getPokemonBaseIncome(item.pokemon, item.formSprite)) * 5;

    // Trigger visual celebration
    triggerTierCinematicEffects(item.tier === "일반" ? "준전설" : item.tier);

    // Sync Workspace if this Pokemon is working
    if (item.isWorking) {
        workspaceSlots.forEach((slotItem, idx) => {
            if (slotItem && slotItem.uid === item.uid) {
                workspaceSlots[idx] = item;
            }
        });
        updateWorkspaceUI();
    }

    // Refresh UI
    updateInventoryUI();
    renderMegaEvolutionChamber();
    updateMegaBadge();
    refreshAchievementProgress(false);
    notifyGameStateChanged(true);
}

// Render Tab 2: Mega Stone Shop (3 Random Stones Every 5 Minutes)
function renderMegaShop() {
    if (megaShopCoinsVal) megaShopCoinsVal.textContent = pokeCoins.toLocaleString();
    if (!megaShopGrid) return;
    megaShopGrid.innerHTML = '';

    if (megaShopStock.length === 0) {
        rotateMegaShopStock();
    }

    megaShopStock.forEach(stone => {
        const owned = ownedMegaStones[stone.id] || 0;
        const canAfford = pokeCoins >= stone.price;

        const card = document.createElement('div');
        card.className = 'mega-shop-card';

        card.innerHTML = `
            <div class="mega-shop-icon-box">
                <img src="asset/items/${stone.file}" class="mega-stone-shop-img" alt="${stone.name}">
            </div>
            <div class="mega-shop-title">${stone.name}</div>
            <div class="mega-shop-desc">${stone.description}</div>
            <div class="mega-shop-compat">대상: <strong>${stone.pokemonName}</strong> (${stone.tier})</div>
            <div class="mega-shop-price">
                <img src="asset/items/pb_gold.png" class="currency-icon-img-sm" alt="Pokécoins">
                ${stone.price.toLocaleString()} Pokécoins
            </div>
            <div class="mega-shop-owned-count">현재 보유: <strong>${owned}개</strong></div>
        `;

        const buyBtn = document.createElement('button');
        buyBtn.className = 'mega-buy-btn';
        buyBtn.textContent = canAfford ? '구매하기' : '코인 부족';
        buyBtn.disabled = !canAfford;

        buyBtn.addEventListener('click', (e) => {
            if (e) e._sfxPlayed = true;
            if (pokeCoins >= stone.price) {
                pokeCoins -= stone.price;
                aShards = pokeCoins;
                if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
                if (megaShopCoinsVal) megaShopCoinsVal.textContent = pokeCoins.toLocaleString();

                ownedMegaStones[stone.id] = (ownedMegaStones[stone.id] || 0) + 1;
                if (typeof playSfx === 'function') playSfx('buy');
                renderMegaShop();
                renderOwnedStonesBar();
                updateMegaBadge();
                notifyGameStateChanged(true);
            }
        });

        card.appendChild(buyBtn);
        megaShopGrid.appendChild(card);
    });
}

// Hook into inventory change
const _origUpdateInventoryUI = updateInventoryUI;
updateInventoryUI = function() {
    _origUpdateInventoryUI();
    updateMegaBadge();
};

// --- Research Lab ---
const researchPanelTitle = document.getElementById('research-panel-title');
const researchPanelSubtitle = document.getElementById('research-panel-subtitle');
const researchOperationTitle = document.getElementById('research-operation-title');
const researchOperationSubtitle = document.getElementById('research-operation-subtitle');
const researchMenuView = document.getElementById('research-menu-view');
const researchOperationView = document.getElementById('research-operation-view');
const researchOptions = document.getElementById('research-options');
const researchStatus = document.getElementById('research-status');
const researchBackBtn = document.getElementById('research-back-btn');
let researchCurrentModule = null;

const RESEARCH_MODULES = [
    { id: 'genes', icons: ['dna_splicers.png'], title: '유전자쐐기', desc: '큐레무와 레시라무 또는 제크로무를 융합합니다.' },
    { id: 'necrozma', icons: ['n_solarizer.png', 'n_lunarizer.png'], title: '네크로플러스솔 / 루나', desc: '네크로즈마를 황혼의 갈기 또는 새벽의 날개 폼으로 바꿉니다.' },
    { id: 'daisp', icons: ['dynamax_band.png'], title: '거다이맥스', desc: '포켓몬을 선택해 16초 연출 후 100초간 다이맥스 상태로 만듭니다.' },
    { id: 'reins', icons: ['shadow_reins_of_unity.png', 'icy_reins_of_unity.png'], title: '유대의고삐', desc: '버드렉스와 두 말 포켓몬을 하나로 융합합니다.' },
    { id: 'orbs', icons: ['griseous_core.png'], title: '오리진 폼 체인지', desc: '디아루가·펄기아·기라티나의 오리진 폼을 해금합니다.' },
    { id: 'ultra-necroz', icons: ['ultranecrozium_z.png'], title: '울트라네크로Z', desc: '황혼의 갈기 또는 새벽의 날개 네크로즈마를 울트라네크로즈마로 바꿉니다.' }
];

const RESEARCH_RECIPES = {
    genes: [
        { name: '화이트큐레무', resultName: '화이트큐레무', sprite: '646-white', previewIcon: 'asset/pokemon/icons/5/646-white.png', cost: 100000, ingredients: [{ id: 646, name: '큐레무' }, { id: 643, name: '레시라무' }] },
        { name: '블랙큐레무', resultName: '블랙큐레무', sprite: '646-black', previewIcon: 'asset/pokemon/icons/5/646-black.png', cost: 100000, ingredients: [{ id: 646, name: '큐레무' }, { id: 644, name: '제크로무' }] }
    ],
    necrozma: [
        { name: '네크로즈마(황혼의 갈기)', resultName: '네크로즈마(황혼의 갈기)', sprite: '800-dusk-mane', previewIcon: 'asset/pokemon/icons/7/800-dusk-mane.png', cost: 50000, ingredients: [{ id: 800, name: '네크로즈마' }, { id: 791, name: '솔가레오' }] },
        { name: '네크로즈마(새벽의 날개)', resultName: '네크로즈마(새벽의 날개)', sprite: '800-dawn-wings', previewIcon: 'asset/pokemon/icons/7/800-dawn-wings.png', cost: 50000, ingredients: [{ id: 800, name: '네크로즈마' }, { id: 792, name: '루나아라' }] }
    ],
    reins: [
        { name: '버드렉스(흑마 탄 모습)', resultName: '버드렉스(흑마 탄 모습)', sprite: '898-shadow', previewIcon: 'asset/pokemon/icons/8/898-shadow.png', cost: 100000, ingredients: [{ id: 898, name: '버드렉스' }, { id: 897, name: '레이스포스' }] },
        { name: '버드렉스(백마 탄 모습)', resultName: '버드렉스(백마 탄 모습)', sprite: '898-ice', previewIcon: 'asset/pokemon/icons/8/898-ice.png', cost: 100000, ingredients: [{ id: 898, name: '버드렉스' }, { id: 896, name: '블리자포스' }] }
    ],
    orbs: [
        { id: 483, name: '디아루가', resultName: '디아루가(오리진폼)', sprite: '483-origin', previewIcon: 'asset/pokemon/icons/4/483-origin.png', itemName: '금강옥', cost: 40000 },
        { id: 484, name: '펄기아', resultName: '펄기아(오리진폼)', sprite: '484-origin', previewIcon: 'asset/pokemon/icons/4/484-origin.png', itemName: '백옥', cost: 40000 },
        { id: 487, name: '기라티나', resultName: '기라티나(오리진폼)', sprite: '487-origin', previewIcon: 'asset/pokemon/icons/4/487-origin.png', itemName: '백금코어', cost: 40000 }
    ]
};

const GIGANTAMAX_SPRITES = {
    3: '3-gigantamax', 6: '6-gigantamax', 9: '9-gigantamax', 12: '12-gigantamax',
    25: '25-gigantamax', 52: '52-gigantamax', 68: '68-gigantamax', 94: '94-gigantamax',
    99: '99-gigantamax', 131: '131-gigantamax', 133: '133-gigantamax', 143: '143-gigantamax',
    569: '569-gigantamax', 809: '809-gigantamax', 812: '812-gigantamax', 815: '815-gigantamax',
    818: '818-gigantamax', 823: '823-gigantamax', 826: '826-gigantamax', 834: '834-gigantamax',
    839: '839-gigantamax', 841: '841-gigantamax', 842: '842-gigantamax', 844: '844-gigantamax',
    849: '849-gigantamax', 851: '851-gigantamax', 858: '858-gigantamax', 861: '861-gigantamax',
    869: '869-gigantamax', 879: '879-gigantamax', 884: '884-gigantamax',
    890: '890-eternamax', 892: '892-gigantamax-single'
};

function isGigantamaxEligiblePokemon(item) {
    if (!item || item.researchName || item.isMega || item.isGigantamax) return false;
    const id = item.pokemon.id;
    if (id === 892) return !item.formSprite || item.formSprite === '892-rapid-strike';
    if (id === 890) return !item.formSprite || item.formSprite === '890-eternamax';
    return !!GIGANTAMAX_SPRITES[id] && !item.formSprite;
}

function getGigantamaxSpriteForItem(item) {
    if (item.pokemon.id === 892) {
        return item.formSprite === '892-rapid-strike'
            ? '892-gigantamax-rapid'
            : '892-gigantamax-single';
    }
    return GIGANTAMAX_SPRITES[item.pokemon.id] || null;
}

function getGigantamaxIncome(item) {
    return (Number(item.income) || 1) * 25;
}

function getEffectiveGigantamaxIncome(item) {
    return Math.round(getGigantamaxIncome(item)
        * getAchievementIncomeMultiplier(item.pokemon.id, item.formSprite || null, item)
        * getGlobalCoinIncomeMultiplier() * 100) / 100;
}

function getGigantamaxTargetName(item) {
    if (item.pokemon.id === 892) {
        return item.formSprite === '892-rapid-strike'
            ? '우라오스(연격의 모습)'
            : '우라오스(일격의 모습)';
    }
    return getInventoryPokemonName(item);
}

function getGigantamaxCooldownRemaining(item, now = Date.now()) {
    return Math.max(0, (Number(item?.gigantamaxCooldownUntil) || 0) - now);
}

function updateCurrencyDisplays() {
    aShards = pokeCoins;
    if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
    const shopCoins = document.getElementById('mega-shop-coins-val');
    if (shopCoins) shopCoins.textContent = pokeCoins.toLocaleString();
    updateInventoryCapacityUI();
}

function setResearchStatus(message, isError = false) {
    researchStatus.textContent = message;
    researchStatus.classList.toggle('error', isError);
}

function openResearchLab() {
    if (researchPreviewInterval) clearInterval(researchPreviewInterval);
    researchPreviewInterval = null;
    researchPreviewGeneration++;
    researchPanelTitle.textContent = '🧪 연구소';
    researchPanelSubtitle.textContent = '특수한 도구로 포켓몬의 힘과 모습을 바꿉니다.';
    researchCurrentModule = null;
    researchMenuView.hidden = false;
    researchOperationView.hidden = true;
    researchPanelTitle.textContent = '🧪 연구소';
    researchPanelSubtitle.textContent = '특수한 도구로 포켓몬의 힘과 모습을 바꿉니다.';
    researchMenuView.innerHTML = '';
    RESEARCH_MODULES.forEach(module => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'research-menu-card';
        const iconMarkup = module.icons.map((file, index) => `${index ? '<span class="research-icon-divider">/</span>' : ''}<img src="asset/items/${file}" alt="${file.replace('.png', '')}">`).join('');
        card.innerHTML = `<span class="research-menu-icon">${iconMarkup}</span><div class="research-menu-title">${module.title}</div><div class="research-menu-desc">${module.desc}</div>`;
        card.addEventListener('click', (e) => {
            if (e) e._sfxPlayed = true;
            if (typeof playSfx === 'function') playSfx('menu_open');
            renderResearchModule(module.id);
        });
        researchMenuView.appendChild(card);
    });
    researchPanel.classList.add('active');
}

function returnToResearchMenu(e) {
    if (e) e._sfxPlayed = true;
    if (typeof playSfx === 'function') playSfx('menu_open');
    openResearchLab();
}

function renderResearchModule(moduleId) {
    const module = RESEARCH_MODULES.find(entry => entry.id === moduleId);
    if (!module) return;
    if (moduleId !== 'daisp') {
        if (researchPreviewInterval) clearInterval(researchPreviewInterval);
        researchPreviewInterval = null;
        researchPreviewGeneration++;
    }
    researchCurrentModule = moduleId;
    researchOperationView.hidden = false;
    researchOperationView.classList.toggle('research-wide', ['genes', 'necrozma', 'reins', 'orbs', 'ultra-necroz'].includes(moduleId));
    researchOperationTitle.textContent = module.title;
    researchOperationSubtitle.textContent = module.desc;
    researchOptions.innerHTML = '';
    researchOptions.classList.remove('daisp-mode');
    setResearchStatus('');

    if (moduleId === 'daisp') {
        renderGigantamaxOptions();
        return;
    }
    if (moduleId === 'orbs') {
        renderOriginFormOptions();
        return;
    }
    if (moduleId === 'ultra-necroz') {
        renderUltraNecrozmaOptions();
        return;
    }
    renderFusionOptions(RESEARCH_RECIPES[moduleId] || []);
}

function renderUltraNecrozmaOptions() {
    const forms = new Set(['800-dusk-mane', '800-dawn-wings']);
    const candidates = inventory.filter(item => item.pokemon.id === 800 && forms.has(item.formSprite) && !item.isMega && !item.isGigantamax && !item.isFavorite);
    const madeCount = inventory.filter(item => item.pokemon.id === 800 && item.formSprite === '800-ultra').length;
    const card = document.createElement('article');
    card.className = 'research-option-card ultra-necroz-option';
    card.innerHTML = `<div class="ultra-necroz-preview"><canvas id="ultra-necroz-preview-canvas" aria-label="울트라네크로즈마 ${madeCount ? '이미지' : '실루엣'}"></canvas>${madeCount ? `<span>제작 ${madeCount}개</span>` : '<span>미발견</span>'}</div><div class="research-option-title">울트라네크로즈마</div><div class="research-option-desc">황혼의 갈기 또는 새벽의 날개 네크로즈마 한 마리를 사용해 변환합니다.</div><div class="research-requirements">변환 가능한 네크로즈마: <strong>${candidates.length}마리</strong><br>필요 재료: <strong>황혼의 갈기 또는 새벽의 날개 1마리</strong></div><div class="research-cost">비용 없음</div>`;
    const canvas = card.querySelector('#ultra-necroz-preview-canvas');
    if (canvas) { canvas.classList.toggle('research-result-silhouette', madeCount === 0); playResearchPokemonAnimation(canvas, POKEMON_BY_ID[800], false, '800-ultra'); }
    const action = document.createElement('button');
    action.type = 'button'; action.className = 'research-action-btn';
    action.textContent = candidates.length ? '울트라네크로즈마 제작' : '황혼의 갈기 / 새벽의 날개 네크로즈마 없음';
    action.disabled = candidates.length === 0;
    action.addEventListener('click', event => {
        event._sfxPlayed = true;
        const source = inventory.find(item => item.pokemon.id === 800 && forms.has(item.formSprite) && !item.isMega && !item.isGigantamax && !item.isFavorite);
        if (!source) return renderResearchModule('ultra-necroz');
        removeInventoryItems([source]);
        const result = { ...source, uid:`research_${Date.now()}_${Math.random().toString(36).slice(2,9)}`, pokemon:{...source.pokemon}, researchName:'울트라네크로즈마', formName:'울트라네크로즈마', formSprite:'800-ultra', income:(Number(source.income) || 8500) * 2, isWorking:false, isMega:false, megaSprite:null, megaStoneId:null, isGigantamax:false };
        inventory.push(result);
        profilePokemonUids = profilePokemonUids.filter(uid => uid !== source.uid);
        updateInventoryUI(); updateWorkspaceUI();
        if (typeof playSfx === 'function') playSfx('buy');
        renderResearchModule('ultra-necroz');
        setResearchStatus(`울트라네크로즈마 제작 완료! 초당 ${result.income.toLocaleString()} 포켓코인을 벌어요.`);
        notifyGameStateChanged(true);
    });
    card.appendChild(action);
    researchOptions.appendChild(card);
}

function getInventoryCount(pokemonId) {
    return inventory.filter(item => item.pokemon.id === pokemonId && !item.researchName && !item.isMega && !item.isGigantamax && !item.isFavorite).length;
}

function renderFusionOptions(recipes) {
    recipes.forEach(recipe => {
        const counts = recipe.ingredients.map(ingredient => getInventoryCount(ingredient.id));
        const canMake = counts.every(count => count > 0);
        const madeCount = inventory.filter(item => item.formSprite === recipe.sprite).length;
        const card = document.createElement('article');
        card.className = 'research-option-card';
        const req = recipe.ingredients.map((ingredient, index) => `<div>${ingredient.name}: <strong>${counts[index]}마리 보유</strong> (1마리 필요)</div>`).join('');
        card.innerHTML = `<div class="research-result-preview"><img src="${recipe.previewIcon}" alt="${recipe.name}" class="${madeCount ? '' : 'research-result-silhouette'}">${madeCount ? `<span>제작 ${madeCount}개</span>` : '<span>미발견</span>'}</div><div class="research-option-title">${recipe.name}</div><div class="research-option-desc">필요한 포켓몬을 각각 1마리 사용해 융합합니다.</div><div class="research-requirements">${req}</div><div class="research-cost">비용 ${recipe.cost.toLocaleString()} 포켓코인</div>`;
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'research-action-btn';
        action.textContent = !canMake ? '재료 포켓몬 부족' : (pokeCoins < recipe.cost ? '포켓코인 부족' : '변환하기');
        action.disabled = !canMake || pokeCoins < recipe.cost;
        action.addEventListener('click', (e) => {
            if (e) e._sfxPlayed = true;
            executeResearchFusion(recipe);
        });
        card.appendChild(action);
        researchOptions.appendChild(card);
    });
}

function findFusionIngredients(recipe) {
    const selected = [];
    for (const ingredient of recipe.ingredients) {
        const match = inventory.find(item => item.pokemon.id === ingredient.id && !item.researchName && !item.isMega && !item.isGigantamax && !item.isFavorite && !selected.includes(item));
        if (!match) return null;
        selected.push(match);
    }
    return selected;
}

function removeInventoryItems(items, allowFavorites = false) {
    if (!allowFavorites && items.some(item => item.isFavorite)) return false;
    const removedUids = new Set(items.map(item => item.uid));
    inventory = inventory.filter(item => !removedUids.has(item.uid));
    profilePokemonUids = profilePokemonUids.map(uid => removedUids.has(uid) ? null : uid);
    workspaceSlots = workspaceSlots.map(item => item && removedUids.has(item.uid) ? null : item);
    items.forEach(item => { item.isWorking = false; });
    return true;
}

function executeResearchFusion(recipe) {
    const ingredients = findFusionIngredients(recipe);
    if (!ingredients) {
        renderResearchModule(researchCurrentModule);
        setResearchStatus('필요한 포켓몬이 포켓몬박스에 없습니다.', true);
        return;
    }
    if (pokeCoins < recipe.cost) {
        setResearchStatus('포켓코인이 부족합니다.', true);
        return;
    }

    pokeCoins -= recipe.cost;
    const template = ingredients[0];
    removeInventoryItems(ingredients);
    const resultIncome = getIncomeWithShinyBonus(getResearchRecipeBaseIncome(recipe), template.isShiny);
    const result = {
        ...template,
        uid: `research_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        pokemon: { ...template.pokemon },
        researchName: recipe.resultName,
        formSprite: recipe.sprite,
        income: resultIncome,
        isMega: false,
        megaSprite: null,
        megaStoneId: null,
        isGigantamax: false,
        gigantamaxExpiresAt: null,
        incomeBeforeGigantamax: null,
        isWorking: false
    };
    inventory.push(result);
    updateCurrencyDisplays();
    updateInventoryUI();
    updateWorkspaceUI();
    if (typeof playSfx === 'function') playSfx('buy');
    renderResearchModule(researchCurrentModule);
    setResearchStatus(`${recipe.resultName} 변환 완료! 초당 ${resultIncome.toLocaleString()} 포켓코인을 벌어요.`);
    notifyGameStateChanged(true);
}

function renderOriginFormOptions() {
    RESEARCH_RECIPES.orbs.forEach(recipe => {
        const candidates = inventory.filter(item => item.pokemon.id === recipe.id && !item.researchName && !item.formSprite && !item.isMega && !item.isGigantamax && !item.isFavorite);
        const madeCount = inventory.filter(item => item.formSprite === recipe.sprite).length;
        const card = document.createElement('article');
        card.className = 'research-option-card';
        card.innerHTML = `<div class="research-result-preview"><img src="${recipe.previewIcon}" alt="${recipe.resultName}" class="${madeCount ? '' : 'research-result-silhouette'}">${madeCount ? `<span>제작 ${madeCount}개</span>` : '<span>미발견</span>'}</div><div class="research-option-title">${recipe.itemName} · ${recipe.resultName}</div><div class="research-option-desc">${recipe.name} 1마리를 오리진 폼으로 바꿉니다.</div><div class="research-requirements">변환 가능한 ${recipe.name}: <strong>${candidates.length}마리</strong></div><div class="research-cost">비용 ${recipe.cost.toLocaleString()} 포켓코인</div>`;
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'research-action-btn';
        action.textContent = !candidates.length ? `${recipe.name} 없음` : (pokeCoins >= recipe.cost ? '오리진 폼으로 변환' : '포켓코인 부족');
        action.disabled = !candidates.length || pokeCoins < recipe.cost;
        action.addEventListener('click', (e) => {
            if (e) e._sfxPlayed = true;
            const item = inventory.find(candidate => candidate.pokemon.id === recipe.id && !candidate.researchName && !candidate.formSprite && !candidate.isMega && !candidate.isGigantamax && !candidate.isFavorite);
            if (!item) return renderResearchModule('orbs');
            if (pokeCoins < recipe.cost) return setResearchStatus('포켓코인이 부족합니다.', true);
            pokeCoins -= recipe.cost;
            const transformedIncome = getIncomeWithShinyBonus(getResearchRecipeBaseIncome(recipe), item.isShiny);
            item.researchName = recipe.resultName;
            item.formSprite = recipe.sprite;
            item.income = transformedIncome;
            updateCurrencyDisplays();
            updateInventoryUI();
            updateWorkspaceUI();
            if (typeof playSfx === 'function') playSfx('buy');
            renderResearchModule('orbs');
            setResearchStatus(`${recipe.resultName} 변환 완료! 초당 ${transformedIncome.toLocaleString()} 포켓코인을 벌어요.`);
            notifyGameStateChanged(true);
        });
        card.appendChild(action);
        researchOptions.appendChild(card);
    });
}

function playResearchPokemonAnimation(canvas, pokemon, isShiny, formSprite = null) {
    if (researchPreviewInterval) clearInterval(researchPreviewInterval);
    researchPreviewInterval = null;
    const generation = ++researchPreviewGeneration;
    const ctx = canvas.getContext('2d');
    canvas.width = 1;
    canvas.height = 1;
    ctx.clearRect(0, 0, 1, 1);
    ctx.imageSmoothingEnabled = false;

    const fname = formSprite || getBaseFileName(pokemon.id);
    const usesSeparateAnimationJson = /-gigantamax(?:-|$)|-eternamax$/.test(fname);
    let key = fname;
    let spriteUrl = `asset/pokemon/${fname}.png`;
    if (usesSeparateAnimationJson) {
        spriteUrl = `asset/pokemon/${isShiny ? 'shiny/' : ''}${fname}.png`;
    } else if (formSprite) {
        const formVariant = getPokemonFormVariant(pokemon.id, formSprite);
        const hasFormShiny = formVariant
            ? formVariant.hasShinySprite
            : (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(formSprite));
        if (isShiny && hasFormShiny) {
            key = `s_${formSprite}`;
            spriteUrl = `asset/pokemon/shiny/${formSprite}.png`;
        }
    } else if (isShiny) {
        if (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[`s_${fname}`] || POKEMON_ATLAS[`s_${pokemon.id}`])) {
            key = POKEMON_ATLAS[`s_${fname}`] ? `s_${fname}` : `s_${pokemon.id}`;
            const shinyName = (typeof EXISTING_SHINY !== 'undefined' && EXISTING_SHINY.has(fname)) ? fname : String(pokemon.id);
            spriteUrl = `asset/pokemon/shiny/${shinyName}.png`;
        } else {
            spriteUrl = `asset/pokemon/shiny/${fname}.png`;
        }
    }

    const atlas = formSprite
        ? ((typeof POKEMON_FORM_ATLAS !== 'undefined' && (POKEMON_FORM_ATLAS[key] || POKEMON_FORM_ATLAS[fname]))
            || (typeof POKEMON_ATLAS !== 'undefined' && (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname]))
            || null)
        : ((typeof POKEMON_ATLAS !== 'undefined')
            ? (POKEMON_ATLAS[key] || POKEMON_ATLAS[fname] || POKEMON_ATLAS[String(pokemon.id)])
            : null);
    const image = new Image();
    image.onload = () => {
        if (generation !== researchPreviewGeneration) return;
        if (usesSeparateAnimationJson) {
            const jsonUrl = `asset/pokemon/${isShiny ? 'shiny/' : ''}${fname}.json`;
            fetch(jsonUrl).then(response => {
                if (!response.ok) throw new Error(`Animation data unavailable: ${jsonUrl}`);
                return response.json();
            }).then(data => {
                if (generation !== researchPreviewGeneration || !Array.isArray(data.frames) || !data.frames.length) return;
                const frames = data.frames;
                const canvasWidth = frames[0].sourceSize?.w || data.meta?.size?.w || 100;
                const canvasHeight = frames[0].sourceSize?.h || data.meta?.size?.h || 100;
                canvas.width = canvasWidth;
                canvas.height = canvasHeight;
                ctx.imageSmoothingEnabled = false;
                let frameIndex = 0;
                const drawFrame = () => {
                    if (generation !== researchPreviewGeneration) return;
                    const frame = frames[frameIndex];
                    const rect = frame.frame;
                    const offset = frame.spriteSourceSize || { x: 0, y: 0, w: rect.w, h: rect.h };
                    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
                    ctx.drawImage(image, rect.x, rect.y, rect.w, rect.h, offset.x, offset.y, offset.w, offset.h);
                    frameIndex = (frameIndex + 1) % frames.length;
                };
                drawFrame();
                if (frames.length > 1) {
                    const frameDelay = Math.max(30, Number(frames[0].duration) || 100);
                    researchPreviewInterval = setInterval(drawFrame, frameDelay);
                }
            }).catch(() => {
                if (generation !== researchPreviewGeneration) return;
                const icon = new Image();
                icon.onload = () => {
                    if (generation !== researchPreviewGeneration) return;
                    canvas.width = canvas.height = 96;
                    ctx.clearRect(0, 0, 96, 96);
                    ctx.drawImage(icon, 0, 0, 96, 96);
                };
                const iconName = isShiny ? `${pokemon.id}s-${fname.replace(`${pokemon.id}-`, '')}` : fname;
                icon.src = `asset/pokemon/icons/${pokemon.gen || 1}/${iconName}.png`;
            });
            return;
        }
        if (atlas && atlas.f && atlas.f.length) {
            const [width, height] = atlas.s;
            const frames = atlas.f;
            canvas.width = width;
            canvas.height = height;
            ctx.imageSmoothingEnabled = false;
            let frameIndex = 0;
            const drawFrame = () => {
                if (generation !== researchPreviewGeneration) return;
                const frame = frames[frameIndex];
                ctx.clearRect(0, 0, width, height);
                ctx.drawImage(image, frame[0], frame[1], frame[2], frame[3], frame[4], frame[5], frame[2], frame[3]);
                frameIndex = (frameIndex + 1) % frames.length;
            };
            drawFrame();
            if (frames.length > 1) researchPreviewInterval = setInterval(drawFrame, 90);
        } else {
            canvas.width = image.width || 64;
            canvas.height = image.height || 64;
            ctx.imageSmoothingEnabled = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0);
        }
    };
    image.onerror = () => {
        if (generation !== researchPreviewGeneration) return;
        const fallback = formSprite ? `asset/pokemon/${formSprite}.png` : `asset/pokemon/${fname}.png`;
        if (image.src.endsWith(fallback)) return;
        image.src = fallback;
    };
    image.src = spriteUrl;
}

function playGigantamaxTransformationAnimation(canvas) {
    if (!canvas) return;
    if (researchPreviewInterval) clearInterval(researchPreviewInterval);
    researchPreviewInterval = null;
    const generation = ++researchPreviewGeneration;
    const ctx = canvas.getContext('2d');
    canvas.width = 400;
    canvas.height = 400;
    ctx.imageSmoothingEnabled = false;
    const sheet = new Image();
    const frames = [
        [10,60,150,170],[205,60,150,170],[405,60,150,170],[600,60,150,170],
        [795,60,150,170],[990,60,150,170],[1180,60,150,170],[1370,60,150,170],
        [15,290,160,210],[205,290,160,210],[395,290,160,210],[585,290,170,210],
        [780,290,180,210],[975,290,210,210],[1220,270,280,240],
        [35,520,250,260],[345,520,250,260],[625,520,250,260],[925,520,250,260],[1235,520,250,260],
        [10,790,300,230],[320,790,300,230],[600,790,300,230],[900,790,300,230],[1200,790,300,230]
    ];
    let startedAt = 0;
    const draw = () => {
        if (generation !== researchPreviewGeneration) return;
        const elapsed = performance.now() - startedAt;
        if (elapsed >= 16000) {
            clearInterval(researchPreviewInterval);
            researchPreviewInterval = null;
            return;
        }
        let frameIndex;
        let shake = false;
        if (elapsed < 5000) {
            frameIndex = Math.min(15, Math.floor(elapsed / (5000 / 16)));
        } else if (elapsed < 13000) {
            frameIndex = 15;
            shake = true;
        } else {
            frameIndex = Math.min(frames.length - 1, 16 + Math.floor((elapsed - 13000) / (3000 / (frames.length - 16))));
        }
        const [sx, sy, sw, sh] = frames[frameIndex];
        const scale = Math.min(340 / sw, 340 / sh);
        const drawWidth = sw * scale;
        const drawHeight = sh * scale;
        const jitterX = shake ? (Math.random() - .5) * 12 : 0;
        const jitterY = shake ? (Math.random() - .5) * 8 : 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(sheet, sx, sy, sw, sh,
            (canvas.width - drawWidth) / 2 + jitterX, (canvas.height - drawHeight) / 2 + jitterY, drawWidth, drawHeight);
    };
    sheet.onload = () => {
        if (generation !== researchPreviewGeneration) return;
        startedAt = performance.now();
        draw();
        researchPreviewInterval = setInterval(draw, 40);
    };
    sheet.onerror = () => {
        if (generation !== researchPreviewGeneration) return;
        canvas.classList.add('daisp-sheet-fallback');
        canvas.style.background = "url('asset/gigantamax.png') center / contain no-repeat";
    };
    sheet.src = 'asset/gigantamax.png';
}

function renderGigantamaxOptions() {
    const effectActive = !!labGigantamax;
    let selected = effectActive ? null : inventory.find(item => item.uid === selectedDaispPokemonUid);
    if (selectedDaispPokemonUid && !selected && !effectActive) selectedDaispPokemonUid = null;
    const displayedIncome = effectActive
        ? (labGigantamax.income || 1500)
            * getAchievementIncomeMultiplier(labGigantamax.pokemon?.id || 0)
            * getGlobalCoinIncomeMultiplier()
        : (selected ? getEffectiveGigantamaxIncome(selected) : 1500);

    researchOptions.classList.add('daisp-mode');
    researchOptions.innerHTML = `
        <div class="daisp-layout">
            <div class="daisp-select-column">
                <button id="daisp-preview-box" class="daisp-preview-box" type="button" ${effectActive ? 'disabled' : ''} aria-label="거다이맥스 대상 선택">
                    <canvas id="daisp-preview-canvas" class="daisp-preview-canvas"></canvas>
                    <span id="daisp-preview-label" class="daisp-preview-label"></span>
                    <span class="daisp-box-hint">${effectActive ? '효과가 끝나면 다시 선택할 수 있어요' : '큰 상자를 눌러 포켓몬 선택'}</span>
                </button>
                <div id="daisp-inventory-list" class="daisp-inventory-list" hidden></div>
            </div>
            <aside class="daisp-action-panel">
                <div class="research-option-title">다이스프</div>
                <div class="research-option-desc">16초 연출 후 100초 동안 다이맥스 상태로 연구실 수익을 얻습니다.</div>
                <div class="research-requirements">다이맥스 유지 <strong>100초</strong><br>연구실 수익 <strong>초당 ${displayedIncome.toLocaleString()} 포켓코인</strong><br>개체별 쿨타임 <strong>10분</strong></div>
                <div class="research-cost">비용 150,000 포켓코인</div>
                <div id="daisp-timer" class="daisp-timer"></div>
                <button id="daisp-transform-btn" class="research-action-btn" type="button">${effectActive ? '다이스프 적용 중' : (pokeCoins >= 150000 ? '다이맥스' : '포켓코인 부족')}</button>
            </aside>
        </div>`;

    const box = document.getElementById('daisp-preview-box');
    const canvas = document.getElementById('daisp-preview-canvas');
    const label = document.getElementById('daisp-preview-label');
    const timer = document.getElementById('daisp-timer');
    const action = document.getElementById('daisp-transform-btn');
    const list = document.getElementById('daisp-inventory-list');

    if (effectActive) {
        const display = labGigantamax;
        box.classList.toggle('daisp-transforming', display.phase === 'transforming');
        if (display.phase === 'transforming') playGigantamaxTransformationAnimation(canvas);
        else playResearchPokemonAnimation(canvas, display.pokemon, display.isShiny, display.sprite);
        box.classList.toggle('daisp-gigantamax-active', display.phase === 'active');
        label.textContent = display.isEternamax
            ? `${display.name} · ${display.phase === 'transforming' ? '무한다이맥스 연출 중' : '무한다이맥스'}`
            : `${display.name} · ${display.phase === 'transforming' ? '다이맥스 연출 중' : '거다이맥스'}`;
        const deadline = display.phase === 'transforming' ? display.transformEndsAt : display.activeExpiresAt;
        const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        timer.textContent = `${display.phase === 'transforming' ? '연출 종료까지' : '남은 시간'} ${Math.floor(seconds / 60)}분 ${String(seconds % 60).padStart(2, '0')}초`;
    } else if (selected) {
        box.classList.remove('daisp-transforming');
        playResearchPokemonAnimation(canvas, selected.pokemon, selected.isShiny, selected.formSprite);
        label.textContent = `${getGigantamaxTargetName(selected)} · 기본폼`;
    } else {
        box.classList.remove('daisp-transforming');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        label.textContent = '포켓몬을 선택하세요';
    }

    const candidates = inventory.filter(isGigantamaxEligiblePokemon);
    box.addEventListener('click', () => {
        if (box.disabled) return;
        const willOpen = list.hidden;
        list.hidden = !willOpen;
        if (!willOpen) return;
        list.innerHTML = '';
        if (!candidates.length) {
            list.innerHTML = '<div class="research-empty">포켓몬박스에 거다이맥스 가능한 포켓몬이 없습니다.</div>';
            return;
        }
        candidates.forEach(item => {
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'daisp-inventory-option';
            const cooldownMs = getGigantamaxCooldownRemaining(item);
            option.disabled = cooldownMs > 0;
            const icon = document.createElement('img');
            icon.src = getInventoryPokemonIconUrl(item);
            icon.alt = '';
            icon.onerror = () => { icon.src = `asset/pokemon/icons/${item.pokemon.gen || 1}/${getBaseFileName(item.pokemon.id)}.png`; };
            const name = document.createElement('span');
            const cooldownSeconds = Math.ceil(cooldownMs / 1000);
            const cooldownText = cooldownMs > 0
                ? ` · 대기 ${Math.floor(cooldownSeconds / 60)}:${String(cooldownSeconds % 60).padStart(2, '0')}`
                : '';
            name.textContent = `${getGigantamaxTargetName(item)}${item.isShiny ? ' ⭐' : ''}${cooldownText}`;
            option.append(icon, name);
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!inventory.includes(item)) return renderResearchModule('daisp');
                if (getGigantamaxCooldownRemaining(item) > 0) return;
                selectedDaispPokemonUid = item.uid;
                renderResearchModule('daisp');
            });
            list.appendChild(option);
        });
    });

    action.disabled = effectActive || !selected || pokeCoins < 150000;
    action.addEventListener('click', (e) => {
        if (e) e._sfxPlayed = true;
        if (effectActive) return;
        if (!selected || !inventory.includes(selected)) return setResearchStatus('먼저 거다이맥스 가능한 포켓몬을 선택하세요.', true);
        if (getGigantamaxCooldownRemaining(selected) > 0) return setResearchStatus('이 포켓몬은 아직 다이맥스 쿨타임 중입니다.', true);
        if (pokeCoins < 150000) return setResearchStatus('포켓코인이 부족합니다.', true);
        pokeCoins -= 150000;
        removeInventoryItems([selected], true);
        const gigantamaxIncome = getGigantamaxIncome(selected);
        if (selected.pokemon.id === 6) achievementStats.gigantamaxCharizardUses = (Number(achievementStats.gigantamaxCharizardUses) || 0) + 1;
        labGigantamax = {
            pokemon: { ...selected.pokemon },
            name: selected.pokemon.id === 890 ? '무한다이노' : getGigantamaxTargetName(selected),
            isShiny: selected.isShiny,
            sprite: getGigantamaxSpriteForItem(selected),
            income: gigantamaxIncome,
            isEternamax: selected.pokemon.id === 890,
            phase: 'transforming',
            transformEndsAt: Date.now() + 16 * 1000,
            activeExpiresAt: Date.now() + 116 * 1000,
            originalItem: { ...selected, isWorking: false }
        };
        selectedDaispPokemonUid = null;
        document.body.classList.remove('daisp-gigantamax-active');
        if (typeof playDynamaxBgmFrom === 'function') playDynamaxBgmFrom(0, false, 16, true);
        updateCurrencyDisplays();
        updateInventoryUI();
        updateWorkspaceUI();
        refreshAchievementProgress(false);
        if (typeof playSfx === 'function') playSfx('buy');
        renderResearchModule('daisp');
        const transformationName = labGigantamax.isEternamax ? '무한다이맥스' : '거다이맥스';
        const effectiveGigantamaxIncome = labGigantamax.income
            * getAchievementIncomeMultiplier(labGigantamax.pokemon.id)
            * getGlobalCoinIncomeMultiplier();
        setResearchStatus(`${labGigantamax.name} ${transformationName} 연출이 시작됐습니다. 16초 후 100초간 초당 ${effectiveGigantamaxIncome.toLocaleString()} 포켓코인을 벌어요.`);
        notifyGameStateChanged(true);
    });

}

researchBackBtn.addEventListener('click', returnToResearchMenu);

// ==================== Cloud Save Serialization API ====================
function serializeFormSetMap(mapObj) {
    const out = {};
    mapObj.forEach((setVal, key) => {
        if (setVal && setVal.size > 0) {
            out[String(key)] = Array.from(setVal);
        }
    });
    return out;
}

function restoreFormSetMap(mapObj, rawObj) {
    mapObj.clear();
    if (!rawObj || typeof rawObj !== 'object') return;
    Object.entries(rawObj).forEach(([key, arr]) => {
        const numKey = Number(key);
        if (!Number.isInteger(numKey) || !Array.isArray(arr)) return;
        const cleanSet = new Set(arr.filter(v => typeof v === 'string' && v.length > 0));
        if (cleanSet.size > 0) {
            mapObj.set(numKey, cleanSet);
        }
    });
}

function hasLocalGameProgress() {
    return totalRolls > 0 || inventory.length > 0 || pokedexDiscovered.size > 0 || claimedAchievementIds.size > 0 || inventoryCapacity > 30 || autoDeleteEnabled || autoDeleteIncomeThreshold > 0 || Object.values(ownedMegaStones).some(v => v > 0) || !!labGigantamax;
}

function exportGameSaveData() {
    const compressedInventory = inventory.map(item => {
        const entry = {
            uid: item.uid,
            pokemonId: item.pokemon ? item.pokemon.id : 1,
            ballId: item.ball ? item.ball.id : 'pb',
            type: item.type || (item.pokemon?.types?.[0] || '노말'),
            tier: item.tier || (item.pokemon?.tier || '일반'),
            isShiny: !!item.isShiny,
            gender: item.gender || '무성',
            income: Number(item.income) || 1,
            isWorking: !!item.isWorking
        };
        if (item.formSprite) entry.formSprite = item.formSprite;
        if (item.formName) entry.formName = item.formName;
        if (item.researchName) entry.researchName = item.researchName;
        if (item.isFavorite) entry.isFavorite = true;
        if (item.gigantamaxCooldownUntil) entry.gigantamaxCooldownUntil = Number(item.gigantamaxCooldownUntil) || 0;
        if (item.hasGigantamaxed) entry.hasGigantamaxed = true;
        if (item.isMega) {
            entry.isMega = true;
            if (item.megaStoneId) entry.megaStoneId = item.megaStoneId;
            if (item.megaSprite) entry.megaSprite = item.megaSprite;
            if (item.megaName) entry.megaName = item.megaName;
        }
        if (item.isGigantamax) {
            entry.isGigantamax = true;
            if (item.gigantamaxExpiresAt) entry.gigantamaxExpiresAt = item.gigantamaxExpiresAt;
            if (item.incomeBeforeGigantamax != null) entry.incomeBeforeGigantamax = item.incomeBeforeGigantamax;
        }
        return entry;
    });

    const cleanMegaStones = {};
    Object.entries(ownedMegaStones).forEach(([stoneId, qty]) => {
        const n = Number(qty);
        if (Number.isFinite(n) && n > 0) {
            cleanMegaStones[stoneId] = Math.floor(n);
        }
    });

    const compressedLabGigantamax = labGigantamax ? {
        pokemonId: labGigantamax.pokemon ? labGigantamax.pokemon.id : 25,
        name: labGigantamax.name || '',
        isShiny: !!labGigantamax.isShiny,
        sprite: labGigantamax.sprite || null,
        income: Number(labGigantamax.income) || 1500,
        isEternamax: !!labGigantamax.isEternamax,
        phase: labGigantamax.phase || 'active',
        transformEndsAt: Number(labGigantamax.transformEndsAt) || 0,
        activeExpiresAt: Number(labGigantamax.activeExpiresAt || labGigantamax.expiresAt) || 0,
        originalItem: labGigantamax.originalItem ? {
            uid: labGigantamax.originalItem.uid,
            pokemonId: labGigantamax.originalItem.pokemon.id,
            ballId: labGigantamax.originalItem.ball?.id || 'pb',
            type: labGigantamax.originalItem.type || labGigantamax.originalItem.pokemon.types[0],
            tier: labGigantamax.originalItem.tier || labGigantamax.originalItem.pokemon.tier,
            isShiny: !!labGigantamax.originalItem.isShiny,
            gender: labGigantamax.originalItem.gender || '무성',
            income: Number(labGigantamax.originalItem.income) || 1,
            formSprite: labGigantamax.originalItem.formSprite || null,
            formName: labGigantamax.originalItem.formName || null,
            isFavorite: !!labGigantamax.originalItem.isFavorite
        } : null
    } : null;

    return {
        version: 2,
        clientSavedAt: Date.now(),
        totalRolls: Number(totalRolls) || 0,
        achievementProgress: { ...achievementProgress },
        claimedAchievementIds: Array.from(claimedAchievementIds),
        achievementStats: { ...achievementStats },
        achievementFlags: Array.from(achievementFlags),
        totalPlayTimeSeconds,
        profileTitle,
        profilePokemonUids: profilePokemonUids.map(uid => uid && inventory.some(item => item.uid === uid) ? uid : null),
        pokeCoins: Number(pokeCoins) || 0,
        inventoryCapacity,
        autoDeleteEnabled,
        autoDeleteIncomeThreshold,
        hasShinyCharm: !!hasShinyCharm,
        inventorySortMode: inventorySortMode || 'newest',
        gymSortMode: gymSortMode || 'newest',
        pokedexDiscovered: Array.from(pokedexDiscovered),
        unlockedPokemonForms: serializeFormSetMap(unlockedPokemonForms),
        pokemonFormRollCycles: serializeFormSetMap(pokemonFormRollCycles),
        ownedMegaStones: cleanMegaStones,
        megaShopStockIds: megaShopStock.map(st => st.id),
        megaShopTimer: Number(megaShopTimer) || 300,
        currentArenaIndex: Number(currentArenaIndex) || 0,
        arenaTimeRemaining: Number(arenaTimeRemaining) || 300,
        bgmVolume: typeof bgmVolume !== 'undefined' ? Number(bgmVolume) : 0.5,
        sfxVolume: typeof sfxVolume !== 'undefined' ? Number(sfxVolume) : 0.8,
        workspaceSlotUids: workspaceSlots.map(slot => (slot && slot.uid ? slot.uid : null)),
        labGigantamax: compressedLabGigantamax,
        inventory: compressedInventory
    };
}

function importGameSaveData(saveData) {
    if (!saveData || typeof saveData !== 'object') return false;

    if (typeof saveData.totalRolls === 'number' && Number.isFinite(saveData.totalRolls)) {
        totalRolls = Math.max(0, Math.floor(saveData.totalRolls));
    }
    achievementProgress = {};
    if (saveData.achievementProgress && typeof saveData.achievementProgress === 'object') {
        for (const achievement of ACHIEVEMENTS) {
            const progress = Number(saveData.achievementProgress[achievement.id]);
            if (Number.isFinite(progress) && progress > 0) achievementProgress[achievement.id] = Math.min(achievement.required, Math.floor(progress));
        }
    }
    const knownAchievementIds = new Set(ACHIEVEMENTS.map(achievement => achievement.id));
    claimedAchievementIds = new Set(Array.isArray(saveData.claimedAchievementIds)
        ? saveData.claimedAchievementIds.filter(id => knownAchievementIds.has(id))
        : []);
    achievementStats = { legendaryObtained: 0, mythicalObtained: 0, shinyObtained: 0, shinyLegendaryObtained: 0, shinyMythicalObtained: 0, gymPlacements: 0, lifetimeCoinsEarned: 0, gigantamaxCharizardUses: 0 };
    if (saveData.achievementStats && typeof saveData.achievementStats === 'object') {
        for (const key of Object.keys(achievementStats)) {
            const value = Number(saveData.achievementStats[key]);
            if (Number.isFinite(value) && value >= 0) achievementStats[key] = value;
        }
    }
    achievementFlags = new Set(Array.isArray(saveData.achievementFlags)
        ? saveData.achievementFlags.filter(flag => typeof flag === 'string')
        : []);
    totalPlayTimeSeconds = Math.max(0, Math.floor(Number(saveData.totalPlayTimeSeconds) || 0));
    profileTitle = typeof saveData.profileTitle === 'string' ? saveData.profileTitle : '';
    profilePokemonUids = Array.isArray(saveData.profilePokemonUids) ? saveData.profilePokemonUids.slice(0,6).map(uid => typeof uid === 'string' ? uid : null) : [];
    const savedCapacity = Number(saveData.inventoryCapacity);
    const legacyInventoryCount = Array.isArray(saveData.inventory) ? saveData.inventory.length : 0;
    inventoryCapacity = Math.min(MAX_INVENTORY_CAPACITY, Math.max(30, Number.isFinite(savedCapacity) && savedCapacity > 0 ? Math.floor(savedCapacity) : legacyInventoryCount));
    autoDeleteEnabled = !!saveData.autoDeleteEnabled;
    autoDeleteIncomeThreshold = Math.max(0, Math.floor(Number(saveData.autoDeleteIncomeThreshold) || 0));
    if (autoDeleteEnabledInput) autoDeleteEnabledInput.checked = autoDeleteEnabled;
    if (autoDeleteThresholdInput) autoDeleteThresholdInput.value = String(autoDeleteIncomeThreshold);
    if (typeof saveData.pokeCoins === 'number' && Number.isFinite(saveData.pokeCoins)) {
        pokeCoins = Math.max(0, Math.round(saveData.pokeCoins * 100) / 100);
        aShards = pokeCoins;
    }
    hasShinyCharm = !!saveData.hasShinyCharm;

    if (typeof saveData.inventorySortMode === 'string') {
        inventorySortMode = saveData.inventorySortMode;
        if (inventorySortSelect) inventorySortSelect.value = inventorySortMode;
    }
    if (typeof saveData.gymSortMode === 'string') {
        gymSortMode = saveData.gymSortMode;
        if (gymSortSelect) gymSortSelect.value = gymSortMode;
    }

    pokedexDiscovered.clear();
    if (Array.isArray(saveData.pokedexDiscovered)) {
        saveData.pokedexDiscovered.forEach(id => {
            const numId = Number(id);
            if (Number.isInteger(numId) && numId > 0) {
                pokedexDiscovered.add(numId);
            }
        });
    }

    restoreFormSetMap(unlockedPokemonForms, saveData.unlockedPokemonForms);
    restoreFormSetMap(pokemonFormRollCycles, saveData.pokemonFormRollCycles);

    ownedMegaStones = {};
    if (saveData.ownedMegaStones && typeof saveData.ownedMegaStones === 'object') {
        Object.entries(saveData.ownedMegaStones).forEach(([stoneId, qty]) => {
            const n = Number(qty);
            if (Number.isFinite(n) && n > 0) {
                ownedMegaStones[stoneId] = Math.floor(n);
            }
        });
    }

    // Rebuild inventory items from compressed records
    const ballById = new Map(BALL_LIST.map(b => [b.id, b]));
    const restoredInventory = [];
    const invByUid = new Map();

    if (Array.isArray(saveData.inventory)) {
        saveData.inventory.forEach(raw => {
            if (!raw || !raw.uid) return;
            const pid = Number(raw.pokemonId);
            const basePokemon = POKEMON_BY_ID[pid];
            if (!basePokemon) return;

            const ballObj = ballById.get(raw.ballId) || BALL_LIST[0];
            const formSprite = raw.formSprite || null;
            const formVariant = formSprite ? getPokemonFormVariant(pid, formSprite) : null;
            const fallbackName = formVariant ? getPokemonFormName(basePokemon, formVariant) : null;
            const hasCompatibleMegaStone = getCompatibleStonesForPokemon(pid, formSprite)
                .some(stone => stone.id === raw.megaStoneId);
            const illegalMegaEvolution = !!raw.isMega && !hasCompatibleMegaStone;
            const remainsMega = !!raw.isMega && !illegalMegaEvolution;
            const recalculateFormIncome = FORM_BASE_STAT_POKEMON_IDS.has(pid) && !raw.researchName && !raw.isGigantamax;
            const restoredIncome = recalculateFormIncome
                ? getIncomeWithShinyBonus(getPokemonBaseIncome(basePokemon, formSprite), !!raw.isShiny) * (remainsMega ? 5 : 1)
                : ((typeof raw.income === 'number' && Number.isFinite(raw.income))
                    ? raw.income
                    : getIncomeWithShinyBonus(getPokemonBaseIncome(basePokemon, formSprite), !!raw.isShiny));
            if (illegalMegaEvolution && raw.megaStoneId) {
                ownedMegaStones[raw.megaStoneId] = (ownedMegaStones[raw.megaStoneId] || 0) + 1;
            }

            const item = {
                uid: String(raw.uid),
                ball: ballObj,
                type: raw.type || basePokemon.types[0],
                tier: raw.tier || basePokemon.tier,
                pokemon: { ...basePokemon },
                formSprite: formSprite,
                formName: raw.formName || fallbackName || null,
                researchName: raw.researchName || null,
                isShiny: !!raw.isShiny,
                isFavorite: !!raw.isFavorite,
                gender: raw.gender || '무성',
                income: restoredIncome,
                isWorking: false,
                isMega: remainsMega,
                megaStoneId: remainsMega ? (raw.megaStoneId || null) : null,
                megaSprite: remainsMega ? (raw.megaSprite || null) : null,
                megaName: remainsMega ? (raw.megaName || null) : null,
                isGigantamax: !!raw.isGigantamax,
                gigantamaxExpiresAt: raw.gigantamaxExpiresAt || null,
                incomeBeforeGigantamax: raw.incomeBeforeGigantamax != null ? raw.incomeBeforeGigantamax : null,
                hasGigantamaxed: !!raw.hasGigantamaxed || (pid === 6 && Number(raw.gigantamaxCooldownUntil) > 0),
                gigantamaxCooldownUntil: Number(raw.gigantamaxCooldownUntil) || 0
            };

            if (!invByUid.has(item.uid)) {
                invByUid.set(item.uid, item);
                restoredInventory.push(item);
                pokedexDiscovered.add(pid);
            }
        });
    }
    inventory = restoredInventory;
    inventoryCapacity = Math.min(MAX_INVENTORY_CAPACITY, Math.max(inventoryCapacity, inventory.length));
    profilePokemonUids = profilePokemonUids.map(uid => uid && inventory.some(item => item.uid === uid) ? uid : null);
    if (inventory.some(item => item.pokemon.id === 6 && item.hasGigantamaxed)) {
        achievementStats.gigantamaxCharizardUses = Math.max(1, Number(achievementStats.gigantamaxCharizardUses) || 0);
    }
    inventory.forEach(item => { if (item.isMega) achievementFlags.add(`mega:${item.pokemon.id}`); });

    // Restore workspace slots & keep isWorking consistent
    workspaceSlots = Array(getGymSlotCapacity()).fill(null);
    syncWorkspaceSlots();
    const assignedUids = new Set();
    if (Array.isArray(saveData.workspaceSlotUids)) {
        for (let i = 0; i < workspaceSlots.length; i++) {
            const uid = saveData.workspaceSlotUids[i];
            if (uid && !assignedUids.has(uid) && invByUid.has(uid)) {
                const slotItem = invByUid.get(uid);
                slotItem.isWorking = true;
                workspaceSlots[i] = slotItem;
                assignedUids.add(uid);
            }
        }
    }

    // Restore Research Lab Gigantamax state
    labGigantamax = null;
    if (saveData.labGigantamax && typeof saveData.labGigantamax === 'object') {
        const gRaw = saveData.labGigantamax;
        const gPokemon = POKEMON_BY_ID[Number(gRaw.pokemonId)];
        if (gPokemon) {
            const expiresAt = Number(gRaw.expiresAt) || 0;
            labGigantamax = {
                pokemon: { ...gPokemon },
                name: gRaw.name || gPokemon.name,
                isShiny: !!gRaw.isShiny,
                sprite: gRaw.sprite || null,
                income: Number(gRaw.income) || 1500,
                isEternamax: !!gRaw.isEternamax,
                phase: gRaw.phase === 'transforming' && Number(gRaw.transformEndsAt) > Date.now() ? 'transforming' : 'active',
                transformEndsAt: Number(gRaw.transformEndsAt) || 0,
                activeExpiresAt: Number(gRaw.activeExpiresAt) || expiresAt,
                originalItem: gRaw.originalItem && POKEMON_BY_ID[Number(gRaw.originalItem.pokemonId)] ? {
                    uid: String(gRaw.originalItem.uid),
                    pokemon: { ...POKEMON_BY_ID[Number(gRaw.originalItem.pokemonId)] },
                    ball: ballById.get(gRaw.originalItem.ballId) || BALL_LIST[0],
                    type: gRaw.originalItem.type || POKEMON_BY_ID[Number(gRaw.originalItem.pokemonId)].types[0],
                    tier: gRaw.originalItem.tier || POKEMON_BY_ID[Number(gRaw.originalItem.pokemonId)].tier,
                    isShiny: !!gRaw.originalItem.isShiny,
                    gender: gRaw.originalItem.gender || '무성',
                    income: Number(gRaw.originalItem.income) || 1,
                    formSprite: gRaw.originalItem.formSprite || null,
                    formName: gRaw.originalItem.formName || null,
                    isFavorite: !!gRaw.originalItem.isFavorite,
                    isWorking: false
                } : null
            };
        }
    }
    selectedDaispPokemonUid = null;
    if (labGigantamax) {
        if (labGigantamax.phase === 'active' && typeof playDynamaxBgmFrom === 'function') {
            document.body.classList.add('daisp-gigantamax-active');
            playDynamaxBgmFrom(170, false, 0, false, true);
        } else if (labGigantamax.phase === 'transforming' && typeof playDynamaxBgmFrom === 'function') {
            document.body.classList.remove('daisp-gigantamax-active');
            const elapsed = Math.max(0, 16 - Math.ceil((labGigantamax.transformEndsAt - Date.now()) / 1000));
            playDynamaxBgmFrom(elapsed, false, Math.max(1, 16 - elapsed), true);
        }
    }

    // Restore Mega Shop Stock & Timer
    if (Array.isArray(saveData.megaShopStockIds) && typeof MEGA_ITEM_BY_ID !== 'undefined') {
        const stock = saveData.megaShopStockIds.map(id => MEGA_ITEM_BY_ID[id]).filter(Boolean);
        if (stock.length > 0) {
            megaShopStock = stock.slice(0, 3);
        } else {
            rotateMegaShopStock();
        }
    }
    if (typeof saveData.megaShopTimer === 'number' && Number.isFinite(saveData.megaShopTimer)) {
        megaShopTimer = Math.max(1, Math.min(300, Math.floor(saveData.megaShopTimer)));
        updateMegaShopTimerDisplay();
    }

    // Restore Arena & Timer
    if (typeof saveData.currentArenaIndex === 'number' && Number.isInteger(saveData.currentArenaIndex)) {
        updateArena(saveData.currentArenaIndex);
    }
    if (typeof saveData.arenaTimeRemaining === 'number' && Number.isFinite(saveData.arenaTimeRemaining)) {
        arenaTimeRemaining = Math.max(1, Math.min(300, Math.floor(saveData.arenaTimeRemaining)));
        if (areaTimerValEl) areaTimerValEl.textContent = formatArenaTime(arenaTimeRemaining);
    }

    // Restore audio volumes if present
    if (typeof saveData.bgmVolume === 'number' && typeof setBgmVolume === 'function') {
        setBgmVolume(saveData.bgmVolume);
        const bgmSlider = document.getElementById('bgm-volume-slider');
        if (bgmSlider) updateSliderGradient(bgmSlider);
    }
    if (typeof saveData.sfxVolume === 'number' && typeof setSfxVolume === 'function') {
        setSfxVolume(saveData.sfxVolume);
        const sfxSlider = document.getElementById('sfx-volume-slider');
        if (sfxSlider) updateSliderGradient(sfxSlider);
    }

    // Refresh all visible displays and panels
    if (totalRollsDisplay) totalRollsDisplay.textContent = totalRolls.toLocaleString();
    updateCurrencyDisplays();
    updateInventoryUI();
    updatePokedexStats();
    updateWorkspaceUI();
    refreshAchievementProgress();
    syncRollDisplaySlots();
    updateMegaBadge();
    renderOwnedStonesBar();

    if (collectionPanel && collectionPanel.classList.contains('active')) renderPokedex();
    if (workspaceSelectModal && workspaceSelectModal.classList.contains('active')) openWorkspaceSelectModal(false);
    if (megaModal && megaModal.classList.contains('active')) {
        if (megaTabBag && megaTabBag.classList.contains('active')) renderMegaStoneBag();
        else if (megaTabShop && megaTabShop.classList.contains('active')) renderMegaShop();
        else renderMegaEvolutionChamber();
    }
    if (researchPanel && researchPanel.classList.contains('active') && researchCurrentModule) {
        renderResearchModule(researchCurrentModule);
    }
    return true;
}

function resetGameStateToDefault() {
    if (typeof stopDynamaxBgm === 'function') stopDynamaxBgm();
    totalRolls = 0;
    pokeCoins = 0;
    inventoryCapacity = 30;
    autoDeleteEnabled = false;
    autoDeleteIncomeThreshold = 0;
    if (autoDeleteEnabledInput) autoDeleteEnabledInput.checked = false;
    if (autoDeleteThresholdInput) autoDeleteThresholdInput.value = '0';
    aShards = pokeCoins;
    hasShinyCharm = false;
    forceNextShiny = false;
    forcedNextPokemonSelection = null;
    inventorySortMode = 'newest';
    gymSortMode = 'newest';
    if (inventorySortSelect) inventorySortSelect.value = 'newest';
    if (gymSortSelect) gymSortSelect.value = 'newest';

    inventory = [];
    pokedexDiscovered.clear();
    achievementProgress = {};
    claimedAchievementIds.clear();
    totalPlayTimeSeconds = 0;
    profileTitle = '';
    profilePokemonUids = [];
    achievementStats = { legendaryObtained: 0, mythicalObtained: 0, shinyObtained: 0, shinyLegendaryObtained: 0, shinyMythicalObtained: 0, gymPlacements: 0, lifetimeCoinsEarned: 0, gigantamaxCharizardUses: 0 };
    achievementFlags.clear();
    workspaceSlots = Array(5).fill(null);
    syncWorkspaceSlots();
    labGigantamax = null;
    selectedDaispPokemonUid = null;
    unlockedPokemonForms.clear();
    pokemonFormRollCycles.clear();
    ownedMegaStones = {};
    megaShopTimer = 300;
    rotateMegaShopStock();
    updateMegaShopTimerDisplay();

    if (animInterval) {
        clearInterval(animInterval);
        animInterval = null;
    }
    animGeneration++;
    if (pokemonCanvas) {
        const ctx = pokemonCanvas.getContext('2d');
        ctx.clearRect(0, 0, pokemonCanvas.width, pokemonCanvas.height);
        pokemonCanvas.classList.remove('revealed', 'shiny-glow', 'glow-준전설', 'glow-패러독스', 'glow-환상', 'glow-초전설');
    }
    if (ballStage) ballStage.style.display = 'flex';
    if (pokemonReveal) pokemonReveal.style.display = 'none';
    if (ballImg) {
        ballImg.src = 'asset/pokeball/pb.png';
        ballImg.className = 'ball-img';
    }
    if (shinyBadge) shinyBadge.style.display = 'none';
    if (resultBall) { resultBall.textContent = '—'; resultBall.style.color = ''; }
    if (resultType) { resultType.textContent = '—'; resultType.className = 'info-value'; resultType.style.backgroundColor = ''; resultType.style.color = ''; }
    if (resultTier) { resultTier.textContent = '—'; resultTier.style.color = ''; }
    if (resultPokemon) { resultPokemon.textContent = '—'; resultPokemon.style.color = ''; }
    if (resultGender) { resultGender.textContent = '—'; }

    if (totalRollsDisplay) totalRollsDisplay.textContent = '0';
    updateCurrencyDisplays();
    updateInventoryUI();
    updatePokedexStats();
    updateWorkspaceUI();
    refreshAchievementProgress();
    syncRollDisplaySlots();
    updateMegaBadge();
    renderOwnedStonesBar();

    if (collectionPanel && collectionPanel.classList.contains('active')) renderPokedex();
    if (megaModal && megaModal.classList.contains('active')) {
        if (megaTabBag && megaTabBag.classList.contains('active')) renderMegaStoneBag();
        else if (megaTabShop && megaTabShop.classList.contains('active')) renderMegaShop();
        else renderMegaEvolutionChamber();
    }
    if (researchPanel && researchPanel.classList.contains('active') && researchCurrentModule) {
        renderResearchModule(researchCurrentModule);
    }
}

window.exportGameSaveData = exportGameSaveData;
window.importGameSaveData = importGameSaveData;
window.hasLocalGameProgress = hasLocalGameProgress;
window.resetGameStateToDefault = resetGameStateToDefault;

// Initialize Mega Shop System (5-Minute Rotation)
initMegaShopSystem();

// --- Initialize ---
if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
initPokedexFilters();
updatePokedexStats();
updateWorkspaceUI();
updateInventoryUI();

const urlParams = new URLSearchParams(window.location.search);
const initialArenaId = urlParams.get('arena');
const initialIndex = initialArenaId ? ARENA_LIST.findIndex(a => a.id === initialArenaId) : 0;
updateArena(initialIndex !== -1 ? initialIndex : 0);
startArenaTimer();

if (urlParams.get('settings')) {
    settingsPanel.classList.add('active');
    if (typeof bgmVolume !== 'undefined') {
        const bgmSlider = document.getElementById('bgm-volume-slider');
        const bgmVal = document.getElementById('bgm-volume-value');
        if (bgmSlider) { bgmSlider.value = Math.round(bgmVolume * 100); updateSliderGradient(bgmSlider); }
        if (bgmVal) bgmVal.textContent = Math.round(bgmVolume * 100) + '%';
    }
    if (typeof sfxVolume !== 'undefined') {
        const sfxSlider = document.getElementById('sfx-volume-slider');
        const sfxVal = document.getElementById('sfx-volume-value');
        if (sfxSlider) { sfxSlider.value = Math.round(sfxVolume * 100); updateSliderGradient(sfxSlider); }
        if (sfxVal) sfxVal.textContent = Math.round(sfxVolume * 100) + '%';
    }
}

if (urlParams.get('mega')) {
    // Add sample Charizard, Lucario, Rayquaza, Kangaskhan, Ampharos, Diancie for testing
    const charizard = POKEMON_DB.find(p => p.id === 6);
    const lucario = POKEMON_DB.find(p => p.id === 448);
    const rayquaza = POKEMON_DB.find(p => p.id === 384);
    const kangaskhan = POKEMON_DB.find(p => p.id === 115);
    const ampharos = POKEMON_DB.find(p => p.id === 181);
    const diancie = POKEMON_DB.find(p => p.id === 719);

    if (charizard) {
        inventory.push({
            uid: 'test_6',
            pokemon: JSON.parse(JSON.stringify(charizard)),
            ball: BALL_LIST[0],
            type: charizard.types[0],
            tier: charizard.tier,
            isShiny: false,
            gender: '수컷 ♂',
            income: charizard.income || 1,
            isWorking: false
        });
    }
    if (lucario) {
        inventory.push({
            uid: 'test_448',
            pokemon: JSON.parse(JSON.stringify(lucario)),
            ball: BALL_LIST[0],
            type: lucario.types[0],
            tier: lucario.tier,
            isShiny: true,
            gender: '수컷 ♂',
            income: lucario.income || 1,
            isWorking: false
        });
    }
    if (kangaskhan) {
        inventory.push({
            uid: 'test_115',
            pokemon: JSON.parse(JSON.stringify(kangaskhan)),
            ball: BALL_LIST[0],
            type: kangaskhan.types[0],
            tier: kangaskhan.tier,
            isShiny: false,
            gender: '암컷 ♀',
            income: kangaskhan.income || 1,
            isWorking: false
        });
    }
    if (ampharos) {
        inventory.push({
            uid: 'test_181',
            pokemon: JSON.parse(JSON.stringify(ampharos)),
            ball: BALL_LIST[0],
            type: ampharos.types[0],
            tier: ampharos.tier,
            isShiny: true,
            gender: '암컷 ♀',
            income: ampharos.income || 1,
            isWorking: false
        });
    }
    if (diancie) {
        inventory.push({
            uid: 'test_719',
            pokemon: JSON.parse(JSON.stringify(diancie)),
            ball: BALL_LIST[3],
            type: diancie.types[0],
            tier: diancie.tier,
            isShiny: false,
            gender: '무성',
            income: diancie.income || 100,
            isWorking: false
        });
    }
    if (rayquaza) {
        inventory.push({
            uid: 'test_384',
            pokemon: JSON.parse(JSON.stringify(rayquaza)),
            ball: BALL_LIST[3],
            type: rayquaza.types[0],
            tier: rayquaza.tier,
            isShiny: false,
            gender: '무성',
            income: rayquaza.income || 200,
            isWorking: false
        });
    }

    // Give test Pokécoins & stones
    pokeCoins = 250000;
    aShards = 250000;
    if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
    ownedMegaStones['charizardite_x'] = 1;
    ownedMegaStones['kangaskhanite'] = 1;
    ownedMegaStones['ampharosite'] = 1;

    updateInventoryUI();
    openMegaModal(urlParams.get('mega') === 'shop' ? 'shop' : 'evo');

    if (urlParams.get('autoEvolve')) {
        setTimeout(() => {
            const btn = document.querySelector('.mega-evolve-btn:not(:disabled)');
            if (btn) btn.click();
        }, 150);
    }
}

if (urlParams.get('testTier')) {
    const tier = urlParams.get('testTier');
    setTimeout(() => {
        const p = POKEMON_DB.find(poke => poke.tier === tier) || POKEMON_DB[0];
        triggerReveal({
            ball: BALL_LIST[3],
            type: p.types[0],
            tier: tier,
            pokemon: JSON.parse(JSON.stringify(p)),
            gender: "수컷 ♂",
            isShiny: false
        });
    }, 100);
}

if (urlParams.get('roll')) {
    setTimeout(roll, 50);
}
