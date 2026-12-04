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
let pokeCoins = 990000; // Pokécoins (화폐)
let aShards = pokeCoins; // 하위 호환성 유지용 별칭
let isRolling = false;
let isAutoRollActive = false;
let hasShinyCharm = false; // 빛나는 부적 보유 여부
let forceNextShiny = false; // 치트: 다음 롤 확정 이로치 여부
let cheatKeyBuffer = []; // 's', 'h', 'i' 연속 입력 감지용 버퍼
let forcedNextPokemonSelection = null; // 지정한 포켓몬·폼·성별을 다음 뽑기에 한 번만 사용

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

const resultBall = document.getElementById('result-ball');
const resultType = document.getElementById('result-type');
const resultTier = document.getElementById('result-tier');
const resultPokemon = document.getElementById('result-pokemon');
const resultGender = document.getElementById('result-gender');

// Overlay Panels
const inventoryBtn = document.getElementById('inventory-btn');
const collectionBtn = document.getElementById('collection-btn');
const workspaceBtn = document.getElementById('workspace-btn');
const researchBtn = document.getElementById('research-btn');
const settingsBtn = document.getElementById('settings-btn');

const inventoryPanel = document.getElementById('inventory-panel');
const collectionPanel = document.getElementById('collection-panel');
const workspacePanel = document.getElementById('workspace-panel');
const researchPanel = document.getElementById('research-panel');
const settingsPanel = document.getElementById('settings-panel');
const workspaceSelectModal = document.getElementById('workspace-select-modal');
const inventoryDetailModal = document.getElementById('inventory-detail-modal');

const inventoryGrid = document.getElementById('inventory-grid');
const pokedexGrid = document.getElementById('pokedex-grid');
const wsSelectGrid = document.getElementById('ws-select-grid');
const inventorySortSelect = document.getElementById('inventory-sort-select');
const gymSortSelect = document.getElementById('gym-sort-select');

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

function getPokemonBaseIncome(pokemon, formSprite = null, unlockedFormCount = 1) {
    const statTotal = POKEMON_BASE_STAT_TOTALS[pokemon.id] || 0;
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
function playPokemonAnimation(pokemon, isShiny, gender, isMega = false, megaSprite = null, formSprite = null) {
    if (animInterval) {
        clearInterval(animInterval);
        animInterval = null;
    }

    // Bump generation counter so any pending img.onload from previous calls becomes stale
    const myGeneration = ++animGeneration;

    // Always use canvas, keep raw sprite sheet img hidden to avoid sheet mosaic glitches
    pokemonSprite.style.display = 'none';
    pokemonCanvas.style.display = 'block';

    // Immediately clear the canvas so the previous pokemon's last frame doesn't linger
    // while the new sprite image is loading
    pokemonCanvas.classList.remove('revealed');
    const ctx = pokemonCanvas.getContext('2d');
    ctx.clearRect(0, 0, pokemonCanvas.width, pokemonCanvas.height);
    ctx.imageSmoothingEnabled = false;

    // Guard helper: returns true if this callback is now stale (a newer request has started)
    function isStale() { return myGeneration !== animGeneration; }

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
            pokemonCanvas.width = sw;
            pokemonCanvas.height = sh;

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
                animInterval = setInterval(renderMegaFrame, 80);
                pokemonCanvas.classList.add('revealed');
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
                pokemonCanvas.width = img.width || 64;
                pokemonCanvas.height = img.height || 64;
                ctx.clearRect(0, 0, pokemonCanvas.width, pokemonCanvas.height);
                ctx.drawImage(img, 0, 0);
                pokemonCanvas.classList.add('revealed');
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

            pokemonCanvas.width = sw;
            pokemonCanvas.height = sh;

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
            animInterval = setInterval(renderFrame, 80); // ~12.5 FPS smooth animation
        } else {
            // Absolute fallback: draw single clipped frame if atlas missing
            pokemonCanvas.width = 64;
            pokemonCanvas.height = 64;
            ctx.clearRect(0, 0, 64, 64);
            ctx.drawImage(img, 0, 0, 64, 64, 0, 0, 64, 64);
        }
        pokemonCanvas.classList.add('revealed');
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
        const shinyThreshold = hasShinyCharm ? (1 / 1365) : (1 / 4096);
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
function triggerShinyEffects() {
    if (!shinyParticlesContainer || !shinyFlashOverlay) return;

    // 1. Flash effect
    shinyFlashOverlay.classList.remove('active');
    void shinyFlashOverlay.offsetWidth; // trigger reflow
    shinyFlashOverlay.classList.add('active');

    // 2. Shiny Glow on Canvas
    if (pokemonCanvas) {
        pokemonCanvas.classList.add('shiny-glow');
    }

    // 3. Generate 16 spinning sparkle stars
    shinyParticlesContainer.innerHTML = '';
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

        shinyParticlesContainer.appendChild(star);
    }
}

// --- Cloud Save Change Notification Hook ---
function notifyGameStateChanged(immediate = false) {
    if (typeof window.onGameStateChanged === 'function') {
        window.onGameStateChanged(immediate);
    }
}

// --- Roll Animation & Presentation ---

function roll() {
    if (isRolling) return;
    isRolling = true;
    rollBtn.disabled = true;
    rollBtn.classList.add('rolling');
    rollBtn.textContent = "ROLLING...";

    // 1. Reset Display: Show ball stage, hide pokemon stage
    ballStage.style.display = 'flex';
    pokemonReveal.style.display = 'none';
    pokemonCanvas.classList.remove('revealed');
    pokemonCanvas.classList.remove('shiny-glow');
    pokemonSprite.classList.remove('revealed');
    shinyBadge.style.display = 'none';
    resultPokemon.textContent = "???";
    resultGender.textContent = "???";

    // Clean up shiny & tier cinematic effects
    if (shinyFlashOverlay) shinyFlashOverlay.classList.remove('active');
    if (shinyParticlesContainer) shinyParticlesContainer.innerHTML = '';
    if (tierCinematicOverlay) tierCinematicOverlay.className = "tier-cinematic-overlay";
    if (tierParticlesContainer) tierParticlesContainer.innerHTML = '';
    if (tierAnnouncementBanner) tierAnnouncementBanner.classList.remove('show');
    if (pokemonCanvas) {
        pokemonCanvas.classList.remove('glow-준전설', 'glow-패러독스', 'glow-환상', 'glow-초전설');
    }

    // Clear canvas and stop ongoing animation
    if (pokemonCanvas) {
        const ctx = pokemonCanvas.getContext('2d');
        ctx.clearRect(0, 0, pokemonCanvas.width, pokemonCanvas.height);
    }
    if (animInterval) {
        clearInterval(animInterval);
        animInterval = null;
    }

    // 2. Pre-execute 5-Stage RNG
    const result = executeRoll();

    // 3. Step 1: Show selected Ball & Shake
    ballImg.src = `asset/pokeball/${result.ball.id}.png`;
    ballImg.className = "ball-img shake";
    resultBall.textContent = `${result.ball.name} (${(result.ball.rate * 100).toFixed(1)}%)`;
    resultBall.style.color = "#fff";

    // 흔들림 효과음 1차 (pb_move)
    setTimeout(() => {
        if (!isRolling) return;
        if (typeof playSfx === 'function') playSfx('pb_move');
    }, 120);

    // Step 2: Reveal Type
    setTimeout(() => {
        if (!isRolling) return;
        renderPokemonTypeIcons(resultType, result.type);
    }, 320);

    // 흔들림 효과음 2차 (pb_move)
    setTimeout(() => {
        if (!isRolling) return;
        if (typeof playSfx === 'function') playSfx('pb_move');
    }, 540);

    // Step 3: Reveal Tier
    setTimeout(() => {
        if (!isRolling) return;
        resultTier.textContent = result.tier;
        const tierColor = {
            "일반": "var(--tier-일반)",
            "준전설": "var(--tier-준전설)",
            "패러독스": "var(--tier-패러독스)",
            "환상": "var(--tier-환상)",
            "초전설": "var(--tier-초전설)"
        }[result.tier];
        resultTier.style.color = tierColor;
    }, 680);

    // 4. Ball Opening Animation & Pokemon Reveal
    setTimeout(() => {
        if (!isRolling) return;
        ballImg.className = "ball-img";
        ballImg.src = `asset/pokeball/${result.ball.id}_open.png`;

        // Wait a tiny moment after ball opens, then reveal animated Pokemon
        setTimeout(() => {
            if (!isRolling) return;
            triggerReveal(result);
        }, 150);

    }, 850);
}

function triggerReveal(result) {
    // 뽑기 결과가 나왔을 때 pb_rel 사운드 출력
    if (typeof playSfx === 'function') playSfx('pb_rel');

    // Switch stages: Hide ball, Show pokemon stage
    ballStage.style.display = 'none';
    pokemonReveal.style.display = 'flex';

    const genderKey = result.gender.includes("암컷") ? "female" : "male";
    playPokemonAnimation(result.pokemon, result.isShiny, genderKey, false, null, result.formSprite);
    
    // 이로치 연출 & 배지
    if (result.isShiny) {
        shinyBadge.style.display = 'inline-block';
        triggerShinyEffects();
    }

    // 희귀 등급 특별 시네마틱 연출
    if (result.tier === "준전설" || result.tier === "패러독스" || result.tier === "환상" || result.tier === "초전설") {
        triggerTierCinematicEffects(result.tier);
    }

    // 정보창 갱신
    resultPokemon.textContent = `#${result.pokemon.id} ${getInventoryPokemonName(result)}`;
    resultPokemon.style.color = result.isShiny ? "#ffd700" : "var(--text-primary)";
    resultGender.textContent = result.gender;

    // 통계 업데이트
    totalRolls++;
    totalRollsDisplay.textContent = totalRolls.toLocaleString();

    // 인벤토리에 추가 & 도감 등록
    inventory.push(result);
    pokedexDiscovered.add(result.pokemon.id);

    // UI 동기화
    updateInventoryUI();
    updatePokedexStats();
    notifyGameStateChanged(false);

    // 롤 상태 해제 (포켓몬을 확인할 수 있도록 딜레이 증가)
    setTimeout(() => {
        isRolling = false;
        rollBtn.disabled = false;
        rollBtn.classList.remove('rolling');
        rollBtn.textContent = "ROLL";

        // Auto Roll 연동 (다음 뽑기까지의 딜레이도 여유 있게 증가)
        if (isAutoRollActive) {
            setTimeout(roll, 850);
        }
    }, 900);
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
            case 'income': return ((b.income || 0) - (a.income || 0)) || orderDifference;
            case 'newest':
            default: return orderDifference;
        }
    });
}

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
    invDetailTier.textContent = `등급: ${item.tier} (수익: +${item.income}/s)`;
    invDetailGender.textContent = `성별: ${item.gender}`;

    inventoryDetailModal.classList.add('active');
}

// 놓아주기 (Release)
invReleaseBtn.addEventListener('click', () => {
    if (!activeInventoryUid) return;
    const idx = inventory.findIndex(item => item.uid === activeInventoryUid);
    if (idx !== -1) {
        inventory.splice(idx, 1);
        updateInventoryUI();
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

// Income Loop (1초마다 자동 수입)
setInterval(() => {
    const now = Date.now();
    let currentIncome = 0;
    workspaceSlots.forEach(slotItem => {
        if (slotItem) {
            currentIncome += slotItem.income || 0;
        }
    });

    if (labGigantamax && labGigantamax.expiresAt > now) currentIncome += labGigantamax.income || 1500;
    if (labGigantamax && labGigantamax.expiresAt <= now && !labGigantamax.expired) {
        labGigantamax.expired = true;
        if (researchPanel && researchPanel.classList.contains('active') && researchCurrentModule === 'daisp') {
            renderResearchModule('daisp');
            setResearchStatus('다이스프의 30분 효과가 끝났습니다. 연구실 포켓코인은 더 이상 쌓이지 않습니다.');
        }
    }

    if (currentIncome > 0) {
        pokeCoins += currentIncome;
        aShards = pokeCoins;
        if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
    }

    if (labGigantamax && !labGigantamax.expired) {
        const timerEl = document.getElementById('daisp-timer');
        if (timerEl) {
            const seconds = Math.max(0, Math.ceil((labGigantamax.expiresAt - now) / 1000));
            timerEl.textContent = `남은 시간 ${Math.floor(seconds / 60)}분 ${String(seconds % 60).padStart(2, '0')}초`;
        }
    }
}, 1000);

function updateWorkspaceUI() {
    let activeWorkers = 0;
    let totalIncome = 0;

    for (let i = 0; i < 5; i++) {
        const item = workspaceSlots[i];
        const previewEl = document.getElementById(`ws-preview-${i}`);
        const nameEl = document.getElementById(`ws-name-${i}`);
        const rateEl = document.getElementById(`ws-rate-${i}`);
        const btn = document.getElementById(`ws-btn-${i}`);

        if (item) {
            activeWorkers++;
            totalIncome += item.income || 0;

            previewEl.innerHTML = '';
            const img = document.createElement('img');
            img.src = getInventoryPokemonIconUrl(item);
            img.onerror = () => handleInventoryIconError(img, item);
            previewEl.appendChild(img);

            nameEl.textContent = getInventoryPokemonName(item);
            nameEl.style.color = "var(--text-primary)";
            rateEl.textContent = `+${item.income || 0}/s`;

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
    workspaceWorkersVal.textContent = `${activeWorkers} / 5`;
}

// Workspace Buttons
for (let i = 0; i < 5; i++) {
    const btn = document.getElementById(`ws-btn-${i}`);
    btn.addEventListener('click', () => {
        if (workspaceSlots[i]) {
            // Remove from Workspace
            const removed = workspaceSlots[i];
            workspaceSlots[i] = null;

            // Find in inventory and reset working state
            const invItem = inventory.find(it => it.uid === removed.uid);
            if (invItem) invItem.isWorking = false;

            updateWorkspaceUI();
            updateInventoryUI();
            notifyGameStateChanged(false);
        } else {
            // Open Assign Modal
            activeWorkspaceSlotIndex = i;
            openWorkspaceSelectModal();
        }
    });
}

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
            nameLabel.textContent = `${getInventoryPokemonName(item)} (+${item.income}/s)`;
            slot.appendChild(nameLabel);

            slot.addEventListener('click', () => {
                item.isWorking = true;
                workspaceSlots[activeWorkspaceSlotIndex] = item;
                workspaceSelectModal.classList.remove('active');
                updateWorkspaceUI();
                updateInventoryUI();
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
            getCompatibleStonesForPokemon(item.pokemon.id) : [];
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

// Render Tab 1: Mega Evolution Chamber
function renderMegaEvolutionChamber() {
    clearMegaCardAnimations();
    renderOwnedStonesBar();
    updateMegaBadge();
    if (!megaPokemonGrid) return;
    megaPokemonGrid.innerHTML = '';

    // Filter inventory: ONLY show Pokémon that can mega evolve
    const candidates = inventory.filter(item => {
        const stones = (typeof getCompatibleStonesForPokemon === 'function') ? 
            getCompatibleStonesForPokemon(item.pokemon.id) : [];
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
        const stones = getCompatibleStonesForPokemon(item.pokemon.id);
        const isMega = !!item.isMega;
        const targetIncome = (Number(item.income) || 1) * 5;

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
        incomeEl.textContent = isMega ? `수익: +${item.income}/s (MAX)` : `수익: +${item.income}/s → +${targetIncome}/s`;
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
    if ((ownedMegaStones[stone.id] || 0) <= 0) return;
    if (item.isMega) return;

    // Deduct stone
    ownedMegaStones[stone.id]--;

    // Mark as Mega Evolution
    item.isMega = true;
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
    { id: 'daisp', icons: ['dynamax_band.png'], title: '거다이맥스', desc: '거다이맥스 포켓몬을 선택해 30분간 연구실 수익을 얻습니다.' },
    { id: 'reins', icons: ['shadow_reins_of_unity.png', 'icy_reins_of_unity.png'], title: '유대의고삐', desc: '버드렉스와 두 말 포켓몬을 하나로 융합합니다.' },
    { id: 'orbs', icons: ['griseous_core.png'], title: '오리진 폼 체인지', desc: '디아루가·펄기아·기라티나의 오리진 폼을 해금합니다.' }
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

function getGigantamaxTargetName(item) {
    if (item.pokemon.id === 892) {
        return item.formSprite === '892-rapid-strike'
            ? '우라오스(연격의 모습)'
            : '우라오스(일격의 모습)';
    }
    return getInventoryPokemonName(item);
}

function updateCurrencyDisplays() {
    aShards = pokeCoins;
    if (pokeCoinsDisplay) pokeCoinsDisplay.textContent = pokeCoins.toLocaleString();
    const shopCoins = document.getElementById('mega-shop-coins-val');
    if (shopCoins) shopCoins.textContent = pokeCoins.toLocaleString();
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
    researchOperationView.classList.toggle('research-wide', ['genes', 'necrozma', 'reins', 'orbs'].includes(moduleId));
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
    renderFusionOptions(RESEARCH_RECIPES[moduleId] || []);
}

function getInventoryCount(pokemonId) {
    return inventory.filter(item => item.pokemon.id === pokemonId && !item.researchName && !item.isMega && !item.isGigantamax).length;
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
        const match = inventory.find(item => item.pokemon.id === ingredient.id && !item.researchName && !item.isMega && !item.isGigantamax && !selected.includes(item));
        if (!match) return null;
        selected.push(match);
    }
    return selected;
}

function removeInventoryItems(items) {
    const removedUids = new Set(items.map(item => item.uid));
    inventory = inventory.filter(item => !removedUids.has(item.uid));
    workspaceSlots = workspaceSlots.map(item => item && removedUids.has(item.uid) ? null : item);
    items.forEach(item => { item.isWorking = false; });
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
        const candidates = inventory.filter(item => item.pokemon.id === recipe.id && !item.researchName && !item.formSprite && !item.isMega && !item.isGigantamax);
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
            const item = inventory.find(candidate => candidate.pokemon.id === recipe.id && !candidate.researchName && !candidate.formSprite && !candidate.isMega && !candidate.isGigantamax);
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

function renderGigantamaxOptions() {
    const effectActive = !!(labGigantamax && !labGigantamax.expired && labGigantamax.expiresAt > Date.now());
    let selected = effectActive ? null : inventory.find(item => item.uid === selectedDaispPokemonUid);
    if (selectedDaispPokemonUid && !selected && !effectActive) selectedDaispPokemonUid = null;
    const displayedIncome = effectActive
        ? (labGigantamax.income || 1500)
        : (selected ? getGigantamaxIncome(selected) : 1500);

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
                <div class="research-option-desc">선택한 포켓몬 한 마리를 포켓몬박스에서 꺼내 연구실에 맡깁니다.</div>
                <div class="research-requirements">효과 시간 <strong>30분</strong><br>연구실 수익 <strong>초당 ${displayedIncome.toLocaleString()} 포켓코인</strong></div>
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

    if (effectActive || labGigantamax) {
        const display = labGigantamax;
        playResearchPokemonAnimation(canvas, display.pokemon, display.isShiny, display.sprite);
        label.textContent = display.isEternamax
            ? `${display.name} · 무한다이맥스`
            : `${display.name} · 거다이맥스`;
        if (display.expired) timer.textContent = '30분 효과 종료';
        else {
            const seconds = Math.max(0, Math.ceil((display.expiresAt - Date.now()) / 1000));
            timer.textContent = `남은 시간 ${Math.floor(seconds / 60)}분 ${String(seconds % 60).padStart(2, '0')}초`;
        }
    } else if (selected) {
        playResearchPokemonAnimation(canvas, selected.pokemon, selected.isShiny, selected.formSprite);
        label.textContent = `${getGigantamaxTargetName(selected)} · 기본폼`;
    } else {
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
            const icon = document.createElement('img');
            icon.src = getInventoryPokemonIconUrl(item);
            icon.alt = '';
            icon.onerror = () => { icon.src = `asset/pokemon/icons/${item.pokemon.gen || 1}/${getBaseFileName(item.pokemon.id)}.png`; };
            const name = document.createElement('span');
            name.textContent = `${getGigantamaxTargetName(item)}${item.isShiny ? ' ⭐' : ''}`;
            option.append(icon, name);
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!inventory.includes(item)) return renderResearchModule('daisp');
                if (labGigantamax && labGigantamax.expired) labGigantamax = null;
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
        if (pokeCoins < 150000) return setResearchStatus('포켓코인이 부족합니다.', true);
        pokeCoins -= 150000;
        removeInventoryItems([selected]);
        const gigantamaxIncome = getGigantamaxIncome(selected);
        labGigantamax = {
            pokemon: { ...selected.pokemon },
            name: selected.pokemon.id === 890 ? '무한다이노' : getGigantamaxTargetName(selected),
            isShiny: selected.isShiny,
            sprite: getGigantamaxSpriteForItem(selected),
            income: gigantamaxIncome,
            isEternamax: selected.pokemon.id === 890,
            expiresAt: Date.now() + 30 * 60 * 1000,
            expired: false
        };
        selectedDaispPokemonUid = null;
        updateCurrencyDisplays();
        updateInventoryUI();
        updateWorkspaceUI();
        if (typeof playSfx === 'function') playSfx('buy');
        renderResearchModule('daisp');
        const transformationName = labGigantamax.isEternamax ? '무한다이맥스' : '거다이맥스';
        setResearchStatus(`${labGigantamax.name}이(가) ${transformationName} 중입니다. 30분 동안 초당 ${labGigantamax.income.toLocaleString()} 포켓코인을 벌어요.`);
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
    return totalRolls > 0 || inventory.length > 0 || pokedexDiscovered.size > 0 || Object.values(ownedMegaStones).some(v => v > 0) || !!labGigantamax;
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
        expiresAt: Number(labGigantamax.expiresAt) || 0,
        expired: !!labGigantamax.expired
    } : null;

    return {
        version: 2,
        clientSavedAt: Date.now(),
        totalRolls: Number(totalRolls) || 0,
        pokeCoins: Number(pokeCoins) || 0,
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
                gender: raw.gender || '무성',
                income: (typeof raw.income === 'number' && Number.isFinite(raw.income))
                    ? raw.income
                    : getIncomeWithShinyBonus(getPokemonBaseIncome(basePokemon, formSprite), !!raw.isShiny),
                isWorking: false,
                isMega: !!raw.isMega,
                megaStoneId: raw.megaStoneId || null,
                megaSprite: raw.megaSprite || null,
                megaName: raw.megaName || null,
                isGigantamax: !!raw.isGigantamax,
                gigantamaxExpiresAt: raw.gigantamaxExpiresAt || null,
                incomeBeforeGigantamax: raw.incomeBeforeGigantamax != null ? raw.incomeBeforeGigantamax : null
            };

            if (!invByUid.has(item.uid)) {
                invByUid.set(item.uid, item);
                restoredInventory.push(item);
                pokedexDiscovered.add(pid);
            }
        });
    }
    inventory = restoredInventory;

    // Restore workspace slots & keep isWorking consistent
    workspaceSlots = Array(5).fill(null);
    const assignedUids = new Set();
    if (Array.isArray(saveData.workspaceSlotUids)) {
        for (let i = 0; i < 5; i++) {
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
                expiresAt: expiresAt,
                expired: !!gRaw.expired || (expiresAt <= Date.now())
            };
        }
    }
    selectedDaispPokemonUid = null;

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
    totalRolls = 0;
    pokeCoins = 990000;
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
    workspaceSlots = Array(5).fill(null);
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
