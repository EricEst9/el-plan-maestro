// --- DATABASE & DEFINITIONS ---

const HERO_CLASSES = {
    guerrero: {
        id: 'guerrero',
        name: 'Bárbaro Sangriento',
        emoji: '🪓',
        class: 'Guerrero',
        colorClass: 'role-red',
        maxHp: 12,
        desc: 'Especialista Rojo. +2 de daño si gana con Asalto (Rojo).',
        aiPreference: ['red', 'red', 'green', 'blue']
    },
    mago: {
        id: 'mago',
        name: 'Mago Rúnico',
        emoji: '🔮',
        class: 'Mago',
        colorClass: 'role-blue',
        maxHp: 8,
        desc: 'Especialista Azul. Si empata con Azul, hace 1 de daño y carga runa (+1 daño sig. turno).',
        aiPreference: ['blue', 'blue', 'red', 'green']
    },
    picaro: {
        id: 'picaro',
        name: 'Sombra Silenciosa',
        emoji: '🗡️',
        class: 'Pícaro',
        colorClass: 'role-green',
        maxHp: 10,
        desc: 'Especialista Verde. Si pierde con Verde contra Azul, solo recibe 1 de daño.',
        aiPreference: ['green', 'green', 'blue', 'red']
    },
    clerigo: {
        id: 'clerigo',
        name: 'Clérigo del Alba',
        emoji: '☀️',
        class: 'Clérigo',
        colorClass: 'role-multi',
        maxHp: 10,
        desc: 'Soporte. Si gana con Azul o Rojo, sana 2 de HP al aliado más herido.',
        aiPreference: ['blue', 'red', 'green']
    },
    alquimista: {
        id: 'alquimista',
        name: 'Alquimista Errante',
        emoji: '🧪',
        class: 'Alquimista',
        colorClass: 'role-multi',
        maxHp: 9,
        desc: 'Reactivo. Si pierde cualquier choque, inflige 2 de daño ácido al enemigo.',
        aiPreference: ['green', 'red', 'blue']
    }
};

const MONSTERS_DB = {
    duende: {
        id: 'duende',
        name: 'Duende Ladino',
        emoji: '👺',
        maxHp: 4,
        desc: 'Prefiere Táctica (Verde).',
        aiPreference: ['green', 'green', 'red', 'blue']
    },
    orco: {
        id: 'orco',
        name: 'Orco Devastador',
        emoji: '👹',
        maxHp: 8,
        desc: 'Favorece Asalto (Rojo).',
        aiPreference: ['red', 'red', 'green', 'blue']
    },
    espectro: {
        id: 'espectro',
        name: 'Espectro del Vacío',
        emoji: '👻',
        maxHp: 6,
        desc: 'Utiliza Canalizar (Azul).',
        aiPreference: ['blue', 'blue', 'green', 'red']
    },
    troll: {
        id: 'troll',
        name: 'Troll de Cueva',
        emoji: '🧌',
        maxHp: 12,
        desc: 'Juega Rojo y Verde.',
        aiPreference: ['red', 'green', 'red', 'green', 'blue']
    }
};

const TRAPS_DB = {
    flechas: {
        id: 'flechas',
        name: 'Trampa de Ballestas',
        emoji: '🏹',
        desc: 'Lanza proyectiles verdes. Hace 2 de daño a un héroe al entrar.',
        effect: (heroes, log, playerName) => {
            const target = getRandomAlive(heroes);
            if (target) {
                target.hp = Math.max(0, target.hp - 2);
                log(`💥 ¡[${playerName}] activa una Ballesta! Hace 2 de daño a ${target.name}.`, 'green-msg');
            }
        }
    },
    lava: {
        id: 'lava',
        name: 'Foso de Lava',
        emoji: '🔥',
        desc: 'Calor abrasador. Las cartas Rojas (Asalto) tienen +1 de daño en esta sala.',
        effect: (room) => {
            room.modifier = { color: 'red', desc: '🔥 Calor abrasador: +1 daño a cartas Rojas' };
        }
    },
    runa: {
        id: 'runa',
        name: 'Runa del Caos',
        emoji: '🌀',
        desc: 'Absorbe magia. La runa brilla ante ataques Azules.',
        effect: (heroes, log, playerName) => {
            log(`🌀 [${playerName}] siente que una Runa del Caos brilla en el calabozo.`, 'blue-msg');
        }
    }
};

const VILLAIN_EVENTS = [
    {
        title: "El Despertar de la Cueva",
        desc: "Has descubierto unas antiguas ruinas subterráneas. ¿Cómo planeas expandir tu influencia?",
        options: [
            {
                text: "Excavar vetas de mineral oscuro (+3 Infamia, pero atraes sospechas)",
                cost: -3,
                reward: (inv) => { inv.plan = "Plan de Codicia: Más trampas disponibles."; }
            },
            {
                text: "Reclutar una avanzadilla de Duendes (Reclutas 2 Duendes por 1 Infamia)",
                cost: 1,
                reward: (inv) => { inv.monsters.push('duende', 'duende'); }
            }
        ]
    },
    {
        title: "La Grieta Elemental",
        desc: "Una brecha de fuego se abre en los niveles inferiores de tu mazmorra. ¿Qué harás con ella?",
        options: [
            {
                text: "Canalizar la energía para fundar un Foso de Lava (Obtienes Trampa: Foso de Lava, cuesta 2 Infamia)",
                cost: 2,
                reward: (inv) => { inv.traps.push('lava'); }
            },
            {
                text: "Someter a las bestias que huyen de la lava (Reclutas 1 Orco gratis)",
                cost: 0,
                reward: (inv) => { inv.monsters.push('orco'); }
            }
        ]
    },
    {
        title: "Mercaderes del Mercado Negro",
        desc: "Un contrabandista elfo oscuro ofrece recursos prohibidos a cambio de tu Infamia acumulada.",
        options: [
            {
                text: "Comprar un Troll de Cueva domesticado (Cuesta 3 Infamia)",
                cost: 3,
                reward: (inv) => { inv.monsters.push('troll'); }
            },
            {
                text: "Comprar planos de Trampas de Ballesta (Obtienes 2 Trampas de Ballesta por 1 Infamia)",
                cost: 1,
                reward: (inv) => { inv.traps.push('flechas', 'flechas'); }
            }
        ]
    },
    {
        title: "La Cripta Olvidada",
        desc: "Tus esbirros han desenterrado un sarcófago sellado con runas brillantes.",
        options: [
            {
                text: "Absorber el alma encerrada para potenciar tus hechizos (Obtienes Trampa: Runa del Caos por 2 Infamia)",
                cost: 2,
                reward: (inv) => { inv.traps.push('runa'); }
            },
            {
                text: "Liberar el espectro encerrado para que sirva en tu ejército (Reclutas 1 Espectro gratis)",
                cost: 0,
                reward: (inv) => { inv.monsters.push('espectro'); }
            }
        ]
    },
    {
        title: "El Sello del Plan Maestro",
        desc: "El rival ya se acerca. Debes elegir la táctica defensiva definitiva para tu guarida.",
        options: [
            {
                text: "Fortificar las salas (Tus monstruos ganan +2 HP máximos en la batalla final, cuesta 2 Infamia)",
                cost: 2,
                reward: (inv, buffs) => {
                    inv.plan = "Plan Defensivo: Monstruos tienen +2 HP.";
                    buffs.monstersHpBonus = 2;
                }
            },
            {
                text: "Preparar emboscadas venenosas (Ganas 1 Duende Ladino y 1 Trampa de Ballesta gratis)",
                cost: 0,
                reward: (inv) => {
                    inv.monsters.push('duende');
                    inv.traps.push('flechas');
                }
            }
        ]
    },
    {
        title: "El Nido de Arañas",
        desc: "Tus túneles han chocado con un nido de arañas gigantes. Puedes amaestrarlas o extraer su veneno.",
        options: [
            {
                text: "Amaestrar las arañas (Obtienes 2 Trampas de Ballesta por 1 Infamia)",
                cost: 1,
                reward: (inv) => { inv.traps.push('flechas', 'flechas'); }
            },
            {
                text: "Vender el veneno extraído en el mercado negro (Ganas 2 Infamia)",
                cost: -2,
                reward: (inv) => { inv.plan = "Plan Comercial: Recursos ampliados."; }
            }
        ]
    },
    {
        title: "El Herrero Cautivo",
        desc: "Has capturado a un maestro herrero enano. ¿En qué lo obligarás a trabajar?",
        options: [
            {
                text: "Forjar armaduras pesadas (+1 HP a todos tus esbirros, cuesta 2 Infamia)",
                cost: 2,
                reward: (inv, buffs) => { buffs.monstersHpBonus = (buffs.monstersHpBonus || 0) + 1; }
            },
            {
                text: "Fabricar trampas de proyectiles en las salas (Obtienes 1 Trampa de Ballesta gratis)",
                cost: 0,
                reward: (inv) => { inv.traps.push('flechas'); }
            }
        ]
    },
    {
        title: "Invocación del Velo",
        desc: "Una extraña neblina mística invade tu guarida. Puedes canalizarla para invocar un sirviente.",
        options: [
            {
                text: "Invocar un Espectro del Vacío místico (Cuesta 2 Infamia)",
                cost: 2,
                reward: (inv) => { inv.monsters.push('espectro'); }
            },
            {
                text: "Disipar la niebla y absorber la energía espiritual (+2 Infamia)",
                cost: -2,
                reward: (inv) => { inv.plan = "Plan Místico: Canalización de esencia."; }
            }
        ]
    },
    {
        title: "El Foso de las Fieras",
        desc: "Un Orco salvaje se ha colado en las celdas inferiores de tu calabozo.",
        options: [
            {
                text: "Domar al Orco alimentándolo (Cuesta 1 Infamia)",
                cost: 1,
                reward: (inv) => { inv.monsters.push('orco'); }
            },
            {
                text: "Azuzarlo para que luche contra tus Goblins (Ganas 1 Infamia, pero no lo reclutas)",
                cost: -1,
                reward: (inv) => {}
            }
        ]
    },
    {
        title: "El Pacto Sangriento",
        desc: "Un demonio menor te ofrece fuerza a cambio de un sacrificio de sangre.",
        options: [
            {
                text: "Aceptar el pacto (+2 HP máximos a todos tus Orcos y Trolls, cuesta 2 Infamia)",
                cost: 2,
                reward: (inv, buffs) => { buffs.monstersHpBonus = (buffs.monstersHpBonus || 0) + 2; }
            },
            {
                text: "Rechazarlo y aprisionar al demonio (Ganas 1 Espectro gratis)",
                cost: 0,
                reward: (inv) => { inv.monsters.push('espectro'); }
            }
        ]
    },
    {
        title: "El Alquimista Loco",
        desc: "Un erudito exiliado ofrece sus servicios y sus frascos de sustancias inestables.",
        options: [
            {
                text: "Comprar suministros explosivos (Obtienes Trampa: Foso de Lava por 2 Infamia)",
                cost: 2,
                reward: (inv) => { inv.traps.push('lava'); }
            },
            {
                text: "Robar sus pertenencias mientras duerme (Ganas 1 Infamia)",
                cost: -1,
                reward: (inv) => {}
            }
        ]
    },
    {
        title: "El Laberinto de Espejos",
        desc: "Una extraña distorsión visual ocurre en una de tus galerías de piedra.",
        options: [
            {
                text: "Instalar espejos mágicos reflectantes (Obtienes Trampa: Runa del Caos por 2 Infamia)",
                cost: 2,
                reward: (inv) => { inv.traps.push('runa'); }
            },
            {
                text: "Romper los cristales para asustar a los intrusos (Ganas 1 Duende gratis)",
                cost: 0,
                reward: (inv) => { inv.monsters.push('duende'); }
            }
        ]
    }
];

// --- COMPETITIVE GAME STATE ---

let gameState = {
    builder: 'A', // 'A' or 'B' during setup
    activeCombatPlayer: 'A', // 'A' or 'B' during crossover combat
    combatLog: [],
    
    // Player A Specific State
    playerA: {
        name: "Jugador A",
        themeClass: "player-a-theme",
        selectedHeroes: [], // selected hero ids
        selectedEvents: [], // randomized events for A
        heroes: [], // active hero instances
        inv: { monsters: [], traps: [], plan: "Plan Básico: Sobrevivir a la incursión." },
        buffs: { monstersHpBonus: 0 },
        dungeon: [], // the dungeon A built (for B to raid!)
        activeRoomIndex: 0, // index of B's dungeon they are raiding
        roundsUsed: 0, // combat rounds played
        status: 'playing', // 'playing', 'victory', 'dead'
        activeHeroClashIndex: 0 // who clashes next
    },
    
    // Player B Specific State
    playerB: {
        name: "Jugador B",
        themeClass: "player-b-theme",
        selectedHeroes: [],
        selectedEvents: [], // randomized events for B
        heroes: [],
        inv: { monsters: [], traps: [], plan: "Plan Básico: Sobrevivir a la incursión." },
        buffs: { monstersHpBonus: 0 },
        dungeon: [], // the dungeon B built (for A to raid!)
        activeRoomIndex: 0, // index of A's dungeon they are raiding
        roundsUsed: 0,
        status: 'playing',
        activeHeroClashIndex: 0
    },
    
    // Solitaire state variables
    infamy: 5,
    currentRound: 1,
    
    // Active clash cards
    heroChosenCard: null,
    monsterChosenCard: null
};

// --- INITIALIZATION ---

window.onload = () => {
    resetGame();
};

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
    });
    
    const target = document.getElementById(screenId);
    target.style.display = 'flex';
    setTimeout(() => {
        target.classList.add('active');
    }, 50);
}

function resetGame() {
    gameState.builder = 'A';
    gameState.activeCombatPlayer = 'A';
    gameState.combatLog = [];
    
    gameState.playerA = {
        name: "Jugador A",
        selectedHeroes: [],
        heroes: [],
        inv: { monsters: [], traps: [], plan: "Plan Básico: Sobrevivir a la incursión." },
        buffs: { monstersHpBonus: 0 },
        dungeon: [],
        activeRoomIndex: 0,
        roundsUsed: 0,
        status: 'playing',
        activeHeroClashIndex: 0
    };
    
    gameState.playerB = {
        name: "Jugador B",
        selectedHeroes: [],
        heroes: [],
        inv: { monsters: [], traps: [], plan: "Plan Básico: Sobrevivir a la incursión." },
        buffs: { monstersHpBonus: 0 },
        dungeon: [],
        activeRoomIndex: 0,
        roundsUsed: 0,
        status: 'playing',
        activeHeroClashIndex: 0
    };
    
    renderHeroSetupGrids();
    showScreen('screen-menu');
    document.getElementById('header-status').innerText = "Fase de Preparación";
}

function renderHeroSetupGrids() {
    const gridA = document.getElementById('hero-grid-player-a');
    const gridB = document.getElementById('hero-grid-player-b');
    gridA.innerHTML = '';
    gridB.innerHTML = '';
    
    // Render classes for Player A
    Object.values(HERO_CLASSES).forEach(hero => {
        const card = document.createElement('div');
        card.className = `hero-select-card`;
        card.id = `hero-a-${hero.id}`;
        card.onclick = () => toggleHeroSelectionCompetitive('A', hero.id);
        card.innerHTML = `
            <span class="hero-sel-avatar">${hero.emoji}</span>
            <span class="hero-sel-name">${hero.name}</span>
            <span class="hero-sel-role ${hero.colorClass}">${hero.class}</span>
        `;
        gridA.appendChild(card);
    });
    
    // Render classes for Player B
    Object.values(HERO_CLASSES).forEach(hero => {
        const card = document.createElement('div');
        card.className = `hero-select-card`;
        card.id = `hero-b-${hero.id}`;
        card.onclick = () => toggleHeroSelectionCompetitive('B', hero.id);
        card.innerHTML = `
            <span class="hero-sel-avatar">${hero.emoji}</span>
            <span class="hero-sel-name">${hero.name}</span>
            <span class="hero-sel-role ${hero.colorClass}">${hero.class}</span>
        `;
        gridB.appendChild(card);
    });
    
    // Pre-select 2 defaults for both to make testing fast
    toggleHeroSelectionCompetitive('A', 'guerrero');
    toggleHeroSelectionCompetitive('A', 'picaro');
    toggleHeroSelectionCompetitive('B', 'mago');
    toggleHeroSelectionCompetitive('B', 'clerigo');
}

function toggleHeroSelectionCompetitive(player, heroId) {
    const pState = player === 'A' ? gameState.playerA : gameState.playerB;
    const list = pState.selectedHeroes;
    const card = document.getElementById(`hero-${player.toLowerCase()}-${heroId}`);
    
    const index = list.indexOf(heroId);
    if (index > -1) {
        list.splice(index, 1);
        card.classList.remove(player === 'A' ? 'selected-a' : 'selected-b');
    } else {
        if (list.length < 2) {
            list.push(heroId);
            card.classList.add(player === 'A' ? 'selected-a' : 'selected-b');
        } else {
            alert("Selecciona exactamente 2 héroes para tu equipo.");
        }
    }
}

// --- SETUP DUELO ---

// Shuffle helper
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function getRandomEvents() {
    return shuffleArray(VILLAIN_EVENTS).slice(0, 5);
}

function startDuelSetup() {
    if (gameState.playerA.selectedHeroes.length !== 2 || gameState.playerB.selectedHeroes.length !== 2) {
        alert("Ambos jugadores deben tener exactamente 2 héroes seleccionados.");
        return;
    }
    
    // Initialize randomized events for both players
    gameState.playerA.selectedEvents = getRandomEvents();
    gameState.playerB.selectedEvents = getRandomEvents();
    
    // Start with Player A building
    gameState.builder = 'A';
    gameState.infamy = 5;
    gameState.currentRound = 1;
    
    document.getElementById('active-builder-badge').innerText = "Jugador A está Diseñando";
    document.getElementById('active-builder-badge').style.background = 'var(--color-blue-glow)';
    document.getElementById('active-builder-badge').style.color = 'var(--color-blue)';
    document.getElementById('inv-title').innerText = "Arsenal del Jugador A";
    
    updateInventoryUI();
    loadSoloEvent(0);
    showScreen('screen-villain-solo');
    document.getElementById('header-status').innerText = "Fase 1: Diseñando Mazmorra A";
}

// --- EVENTS PHASE 1 ---

function updateInventoryUI() {
    document.getElementById('infamy-points').innerText = gameState.infamy;
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    
    // Monsters list
    const monstersUl = document.getElementById('inv-monsters');
    monstersUl.innerHTML = '';
    if (activePlayer.inv.monsters.length === 0) {
        monstersUl.innerHTML = '<li class="empty-msg">Ninguno aún (elige eventos)</li>';
    } else {
        activePlayer.inv.monsters.forEach(mid => {
            const m = MONSTERS_DB[mid];
            monstersUl.innerHTML += `<li><span>${m.emoji} ${m.name}</span> <span class="cost-free">Listo</span></li>`;
        });
    }
    
    // Traps list
    const trapsUl = document.getElementById('inv-traps');
    trapsUl.innerHTML = '';
    if (activePlayer.inv.traps.length === 0) {
        trapsUl.innerHTML = '<li class="empty-msg">Ninguna aún</li>';
    } else {
        activePlayer.inv.traps.forEach(tid => {
            const t = TRAPS_DB[tid];
            trapsUl.innerHTML += `<li><span>${t.emoji} ${t.name}</span> <span class="cost-free">Lista</span></li>`;
        });
    }
    
    document.getElementById('inv-plan').innerText = activePlayer.inv.plan;
}

function loadSoloEvent(eventIndex) {
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    
    if (eventIndex >= activePlayer.selectedEvents.length) {
        // Events done, proceed to map layout
        setupMapBuildingCompetitive();
        return;
    }
    
    gameState.currentRound = eventIndex + 1;
    document.getElementById('solo-round-title').innerText = `Ronda ${gameState.currentRound} de 5`;
    
    const ev = activePlayer.selectedEvents[eventIndex];
    document.getElementById('event-title').innerText = ev.title;
    document.getElementById('event-desc').innerText = ev.desc;
    
    const optionsDiv = document.getElementById('event-options');
    optionsDiv.innerHTML = '';
    
    ev.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'ev-option-btn';
        
        let costText = "";
        const cost = opt.cost;
        if (cost > 0) {
            costText = `<span class="ev-opt-cost cost-lose">-${cost} Infamia</span>`;
        } else if (cost < 0) {
            costText = `<span class="ev-opt-cost cost-gain">+${Math.abs(cost)} Infamia</span>`;
        } else {
            costText = `<span class="ev-opt-cost cost-free">Gratis</span>`;
        }
        
        if (cost > gameState.infamy) {
            btn.disabled = true;
            btn.style.opacity = 0.4;
            btn.style.cursor = 'not-allowed';
            costText = `<span class="ev-opt-cost cost-lose">Requiere ${cost} Infamia</span>`;
        }
        
        btn.innerHTML = `
            <span class="ev-opt-text">${opt.text}</span>
            ${costText}
        `;
        
        btn.onclick = () => {
            gameState.infamy -= cost;
            opt.reward(activePlayer.inv, activePlayer.buffs);
            updateInventoryUI();
            loadSoloEvent(eventIndex + 1);
        };
        
        optionsDiv.appendChild(btn);
    });
}

// --- FASE 1.5: DISTRIBUCIÓN DEL CALABOZO ---

let assigningRoomId = null;

function setupMapBuildingCompetitive() {
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    
    document.getElementById('map-screen-title').innerText = `Calabozo de ${activePlayer.name}`;
    document.getElementById('map-screen-desc').innerText = `Asigna monstruos y trampas para ponérselo difícil al rival.`;
    document.getElementById('btn-map-action').innerText = "Guardar Diseño 🚪";
    
    // Clear/Set map rooms
    activePlayer.dungeon = [
        { id: 1, name: "Vestíbulo de Piedra", modifier: null, monsters: [], traps: [], state: 'unlocked' },
        { id: 2, name: "Cámara del Eco", modifier: null, monsters: [], traps: [], state: 'unlocked' },
        { id: 3, name: "Templo del Trono", modifier: null, monsters: [], traps: [], state: 'unlocked' }
    ];
    
    renderDungeonRoomsCompetitive(true);
    showScreen('screen-map');
}

function renderDungeonRoomsCompetitive(isEditMode = false) {
    const grid = document.getElementById('dungeon-rooms-grid');
    grid.innerHTML = '';
    
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    
    activePlayer.dungeon.forEach((room, idx) => {
        const card = document.createElement('div');
        card.className = `room-card unlocked`;
        
        let contentHtml = `
            <div class="room-contents">
                <div class="room-content-item">
                    <span>👾 Monstruos:</span>
                    <span>${room.monsters.map(m => MONSTERS_DB[m].emoji).join(' ')} (${room.monsters.length})</span>
                </div>
                <div class="room-content-item">
                    <span>🕸️ Trampas:</span>
                    <span>${room.traps.map(t => TRAPS_DB[t].emoji).join(' ')} (${room.traps.length})</span>
                </div>
            </div>
            <button class="btn-assign-room" onclick="openAssignmentCompetitive(${room.id})">Configurar Sala</button>
        `;
        
        card.innerHTML = `
            <div class="room-header">
                <span class="room-title">${room.name}</span>
                <span class="room-mod-badge">${room.modifier ? room.modifier.desc : 'Sin efectos'}</span>
            </div>
            ${contentHtml}
        `;
        grid.appendChild(card);
    });
}

function openAssignmentCompetitive(roomId) {
    assigningRoomId = roomId;
    const sidebar = document.getElementById('assignment-sidebar');
    sidebar.classList.remove('hidden');
    
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    document.getElementById('assign-title').innerText = `Configurar Sala: ${activePlayer.dungeon.find(r => r.id === roomId).name}`;
    
    renderAssignmentOptionsCompetitive();
}

function closeAssignmentSidebar() {
    document.getElementById('assignment-sidebar').classList.add('hidden');
    assigningRoomId = null;
}

function renderAssignmentOptionsCompetitive() {
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    const room = activePlayer.dungeon.find(r => r.id === assigningRoomId);
    
    // Monsters grid
    const monstersGrid = document.getElementById('assign-monsters-grid');
    monstersGrid.innerHTML = '';
    
    const allPlacedMonsters = [];
    activePlayer.dungeon.forEach(r => { allPlacedMonsters.push(...r.monsters); });
    
    const invMonsterCounts = {};
    activePlayer.inv.monsters.forEach(m => { invMonsterCounts[m] = (invMonsterCounts[m] || 0) + 1; });
    
    const placedMonsterCounts = {};
    allPlacedMonsters.forEach(m => { placedMonsterCounts[m] = (placedMonsterCounts[m] || 0) + 1; });
    
    const uniqueTypes = [...new Set(activePlayer.inv.monsters)];
    if (uniqueTypes.length === 0) {
        monstersGrid.innerHTML = '<p class="section-desc">No tienes monstruos en tu inventario.</p>';
    }
    
    uniqueTypes.forEach(mid => {
        const m = MONSTERS_DB[mid];
        const available = (invMonsterCounts[mid] || 0) - (placedMonsterCounts[mid] || 0);
        const placedInCurrentRoom = room.monsters.filter(x => x === mid).length;
        
        const btnAdd = document.createElement('button');
        btnAdd.className = 'btn-assign-choice';
        btnAdd.disabled = available <= 0;
        btnAdd.innerHTML = `<span>➕ ${m.emoji} ${m.name} (Disponibles: ${available})</span>`;
        btnAdd.onclick = () => {
            room.monsters.push(mid);
            renderAssignmentOptionsCompetitive();
            renderDungeonRoomsCompetitive(true);
        };
        
        const btnRemove = document.createElement('button');
        btnRemove.className = 'btn-assign-choice';
        btnRemove.disabled = placedInCurrentRoom <= 0;
        btnRemove.innerHTML = `<span>➖ Quitar de Sala (En sala: ${placedInCurrentRoom})</span>`;
        btnRemove.onclick = () => {
            const idx = room.monsters.indexOf(mid);
            if (idx > -1) room.monsters.splice(idx, 1);
            renderAssignmentOptionsCompetitive();
            renderDungeonRoomsCompetitive(true);
        };
        
        monstersGrid.appendChild(btnAdd);
        monstersGrid.appendChild(btnRemove);
    });
    
    // Traps grid
    const trapsGrid = document.getElementById('assign-traps-grid');
    trapsGrid.innerHTML = '';
    
    const allPlacedTraps = [];
    activePlayer.dungeon.forEach(r => { allPlacedTraps.push(...r.traps); });
    
    const invTrapCounts = {};
    activePlayer.inv.traps.forEach(t => { invTrapCounts[t] = (invTrapCounts[t] || 0) + 1; });
    
    const placedTrapCounts = {};
    allPlacedTraps.forEach(t => { placedTrapCounts[t] = (placedTrapCounts[t] || 0) + 1; });
    
    const uniqueTraps = [...new Set(activePlayer.inv.traps)];
    if (uniqueTraps.length === 0) {
        trapsGrid.innerHTML = '<p class="section-desc">No tienes trampas en tu inventario.</p>';
    }
    
    uniqueTraps.forEach(tid => {
        const t = TRAPS_DB[tid];
        const available = (invTrapCounts[tid] || 0) - (placedTrapCounts[tid] || 0);
        const placedInCurrentRoom = room.traps.filter(x => x === tid).length;
        
        const btnAdd = document.createElement('button');
        btnAdd.className = 'btn-assign-choice';
        btnAdd.disabled = available <= 0;
        btnAdd.innerHTML = `<span>➕ ${t.emoji} ${t.name} (Disponibles: ${available})</span>`;
        btnAdd.onclick = () => {
            room.traps.push(tid);
            if (tid === 'lava') t.effect(room);
            renderAssignmentOptionsCompetitive();
            renderDungeonRoomsCompetitive(true);
        };
        
        const btnRemove = document.createElement('button');
        btnRemove.className = 'btn-assign-choice';
        btnRemove.disabled = placedInCurrentRoom <= 0;
        btnRemove.innerHTML = `<span>➖ Quitar de Sala (En sala: ${placedInCurrentRoom})</span>`;
        btnRemove.onclick = () => {
            const idx = room.traps.indexOf(tid);
            if (idx > -1) room.traps.splice(idx, 1);
            if (tid === 'lava') room.modifier = null;
            renderAssignmentOptionsCompetitive();
            renderDungeonRoomsCompetitive(true);
        };
        
        trapsGrid.appendChild(btnAdd);
        trapsGrid.appendChild(btnRemove);
    });
}

function handleMapActionCompetitive() {
    closeAssignmentSidebar();
    const activePlayer = gameState.builder === 'A' ? gameState.playerA : gameState.playerB;
    
    // Validate: must assign at least 1 monster to dungeon
    const totalMonsters = activePlayer.dungeon.reduce((sum, r) => sum + r.monsters.length, 0);
    if (totalMonsters === 0) {
        alert("¡Debes colocar al menos un monstruo en tu calabozo para defenderlo!");
        return;
    }
    
    if (gameState.builder === 'A') {
        // A is done. Switch to B building
        gameState.builder = 'B';
        gameState.infamy = 5;
        gameState.currentRound = 1;
        
        document.getElementById('active-builder-badge').innerText = "Jugador B está Diseñando";
        document.getElementById('active-builder-badge').style.background = 'var(--color-blue-glow)';
        document.getElementById('active-builder-badge').style.color = 'var(--accent)';
        document.getElementById('inv-title').innerText = "Arsenal del Jugador B";
        
        updateInventoryUI();
        loadSoloEvent(0);
        showScreen('screen-villain-solo');
        document.getElementById('header-status').innerText = "Fase 1: Diseñando Mazmorra B";
    } else {
        // Both dungeons are built. Let's start the crossover incursion!
        initializeCompetitiveIncursions();
    }
}

// --- FASE 2: INCURSIÓN COMPETITIVA ---

function initializeCompetitiveIncursions() {
    // 1. Prepare heroes teams
    gameState.playerA.heroes = gameState.playerA.selectedHeroes.map(cid => {
        const base = HERO_CLASSES[cid];
        return { ...base, hp: base.maxHp, status: 'alive', selectedCard: null, runeActive: false };
    });
    
    gameState.playerB.heroes = gameState.playerB.selectedHeroes.map(cid => {
        const base = HERO_CLASSES[cid];
        return { ...base, hp: base.maxHp, status: 'alive', selectedCard: null, runeActive: false };
    });
    
    // 2. Lock rooms for raid
    // Player A raids Dungeon B (built by Player B)
    gameState.playerB.dungeon[0].state = 'unlocked';
    gameState.playerB.dungeon[1].state = 'locked';
    gameState.playerB.dungeon[2].state = 'locked';
    
    // Player B raids Dungeon A (built by Player A)
    gameState.playerA.dungeon[0].state = 'unlocked';
    gameState.playerA.dungeon[1].state = 'locked';
    gameState.playerA.dungeon[2].state = 'locked';
    
    // Reset indicators
    gameState.playerA.activeRoomIndex = 0;
    gameState.playerB.activeRoomIndex = 0;
    gameState.playerA.roundsUsed = 0;
    gameState.playerB.roundsUsed = 0;
    gameState.playerA.status = 'playing';
    gameState.playerB.status = 'playing';
    
    gameState.activeCombatPlayer = 'A'; // A starts
    
    // Start active combat room
    startActivePlayerCombatRound();
    showScreen('screen-combat');
    document.getElementById('header-status').innerText = "Fase 2: Duelo Táctico en Curso";
}

function startActivePlayerCombatRound() {
    const activeP = gameState.activeCombatPlayer;
    const pState = activeP === 'A' ? gameState.playerA : gameState.playerB;
    const opponent = activeP === 'A' ? gameState.playerB : gameState.playerA;
    
    // Dungeon being raided: A raids B's dungeon, B raids A's dungeon
    const dungeonRaided = opponent.dungeon;
    const activeRoom = dungeonRaided[pState.activeRoomIndex];
    
    // Check if we need to trigger trap effects when entering room
    // Simple state: trigger trap if rounds in this room is 0 and no monsters have fought yet
    // Since we handle this on room load, let's load room monsters
    if (!pState.monstersInRoom) {
        const hpBonus = opponent.buffs.monstersHpBonus || 0;
        pState.monstersInRoom = activeRoom.monsters.map(mid => {
            const base = MONSTERS_DB[mid];
            return {
                ...base,
                hp: base.maxHp + hpBonus,
                maxHp: base.maxHp + hpBonus,
                status: 'alive',
                selectedCard: null
            };
        });
        pState.activeHeroClashIndex = 0;
        
        // Trigger instant traps in this room
        activeRoom.traps.forEach(tid => {
            const trap = TRAPS_DB[tid];
            if (trap.id !== 'lava') {
                trap.effect(pState.heroes, addLogCompetitive, pState.name);
            }
        });
    }
    
    // Set UI indicators
    updateProgressTracksUI();
    setupCombatClashCompetitive();
}

function setupCombatClashCompetitive() {
    const activeP = gameState.activeCombatPlayer;
    const pState = activeP === 'A' ? gameState.playerA : gameState.playerB;
    const opponent = activeP === 'A' ? gameState.playerB : gameState.playerA;
    
    // Check if player has finished raiding
    if (pState.status !== 'playing') {
        toggleActiveCombatPlayer();
        return;
    }
    
    // Get room details
    const activeRoom = opponent.dungeon[pState.activeRoomIndex];
    
    // Visual indicators in center panel
    const centerPanel = document.getElementById('combat-center-panel');
    const titleAnnouncement = document.getElementById('active-turn-announcement');
    
    if (activeP === 'A') {
        centerPanel.className = "combat-center card-panel glass player-a-active-theme";
        titleAnnouncement.innerText = "Turno de: Jugador A 🛡️";
        titleAnnouncement.style.color = "var(--color-blue)";
        document.getElementById('combat-heroes-header').innerText = "Héroes del Jugador A";
        document.getElementById('combat-heroes-header').style.color = "var(--color-blue)";
    } else {
        centerPanel.className = "combat-center card-panel glass player-b-active-theme";
        titleAnnouncement.innerText = "Turno de: Jugador B ⚡";
        titleAnnouncement.style.color = "var(--accent)";
        document.getElementById('combat-heroes-header').innerText = "Héroes del Jugador B";
        document.getElementById('combat-heroes-header').style.color = "var(--accent)";
    }
    
    document.getElementById('combat-room-name').innerText = `Dungeon Rival: ${activeRoom.name}`;
    if (activeRoom.modifier) {
        document.getElementById('combat-room-modifier').innerText = activeRoom.modifier.desc;
        document.getElementById('combat-room-modifier').classList.remove('hidden');
    } else {
        document.getElementById('combat-room-modifier').classList.add('hidden');
    }
    
    // Find next hero to fight
    const nextHeroIdx = pState.heroes.findIndex((h, idx) => h.status === 'alive' && h.selectedCard === null);
    
    if (nextHeroIdx > -1) {
        pState.activeHeroClashIndex = nextHeroIdx;
        const hero = pState.heroes[nextHeroIdx];
        
        // Find next monster to fight
        const monster = pState.monstersInRoom.find(m => m.status === 'alive');
        if (!monster) {
            endOfCombatRoundCompetitive();
            return;
        }
        
        const monsterIdx = pState.monstersInRoom.indexOf(monster);
        
        // Set action target
        document.getElementById('active-character-name').innerText = hero.name;
        
        // Setup card slot UI
        document.getElementById('hero-clash-card').innerHTML = '<div class="card-back">❓</div>';
        document.getElementById('enemy-clash-card').innerHTML = '<div class="card-back">❓</div>';
        
        // AI chooses monster's card secretly
        gameState.monsterChosenCard = getAIChoice(monster);
        
        // Render characters lists
        renderCombatCharactersCompetitive();
        
        // Show card selectors
        document.getElementById('combat-action-selector').classList.remove('hidden');
        document.getElementById('combat-system-controls').classList.add('hidden');
    } else {
        // End of round for this player
        endOfCombatRoundCompetitive();
    }
}

function selectCardCompetitive(color) {
    gameState.heroChosenCard = color;
    
    document.getElementById('combat-action-selector').classList.add('hidden');
    document.getElementById('combat-system-controls').classList.remove('hidden');
    document.getElementById('btn-reveal-clash').classList.remove('hidden');
    document.getElementById('btn-next-clash').classList.add('hidden');
    
    document.getElementById('hero-clash-card').innerHTML = '<div class="card-back">🔒</div>';
    document.getElementById('enemy-clash-card').innerHTML = '<div class="card-back">🔒</div>';
}

function resolveClashCompetitive() {
    const activeP = gameState.activeCombatPlayer;
    const pState = activeP === 'A' ? gameState.playerA : gameState.playerB;
    const opponent = activeP === 'A' ? gameState.playerB : gameState.playerA;
    
    const hero = pState.heroes[pState.activeHeroClashIndex];
    const monster = pState.monstersInRoom.find(m => m.status === 'alive');
    
    const hCard = gameState.heroChosenCard;
    const mCard = gameState.monsterChosenCard;
    
    // Cards markup
    const heroSlot = document.getElementById('hero-clash-card');
    const enemySlot = document.getElementById('enemy-clash-card');
    
    heroSlot.innerHTML = getCardMarkupCompetitive(hCard, hero);
    enemySlot.innerHTML = getCardMarkupCompetitive(mCard, monster);
    
    heroSlot.classList.add('clash-left-anim');
    enemySlot.classList.add('clash-right-anim');
    
    setTimeout(() => {
        heroSlot.classList.remove('clash-left-anim');
        enemySlot.classList.remove('clash-right-anim');
    }, 500);
    
    // Resolve PPT
    let winner = null;
    if (hCard === mCard) winner = 'draw';
    else if (
        (hCard === 'red' && mCard === 'blue') ||
        (hCard === 'blue' && mCard === 'green') ||
        (hCard === 'green' && mCard === 'red')
    ) {
        winner = 'hero';
    } else {
        winner = 'monster';
    }
    
    // Damage calculation
    let damage = 2;
    const activeRoom = opponent.dungeon[pState.activeRoomIndex];
    let roomModLog = "";
    if (activeRoom.modifier && activeRoom.modifier.color) {
        if (winner === 'hero' && hCard === activeRoom.modifier.color) {
            damage += 1;
            roomModLog = ` (+1 entorno)`;
        } else if (winner === 'monster' && mCard === activeRoom.modifier.color) {
            damage += 1;
            roomModLog = ` (+1 entorno)`;
        }
    }
    
    addLogCompetitive(`⚔️ [${pState.name}]: ${hero.emoji} ${hero.class} [${getColorNameCompetitive(hCard)}] vs ${monster.emoji} ${monster.name} [${getColorNameCompetitive(mCard)}]`, 'clash-msg');
    
    // Apply damage and conditions
    if (winner === 'hero') {
        let finalDamage = damage;
        if (hero.id === 'mago' && hero.runeActive) {
            finalDamage += 1;
            hero.runeActive = false;
            addLogCompetitive(`🔮 [${pState.name}] consume runa (+1 daño).`);
        }
        if (hero.id === 'guerrero' && hCard === 'red') {
            finalDamage += 2;
            addLogCompetitive(`🪓 ¡Bárbaro furioso! hace +2 daño.`, 'red-msg');
        }
        if (hero.id === 'clerigo' && (hCard === 'red' || hCard === 'blue')) {
            healMostInjuredHeroCompetitive(pState, 2);
        }
        
        monster.hp = Math.max(0, monster.hp - finalDamage);
        addLogCompetitive(`💥 ${hero.name} inflige ${finalDamage} daño a ${monster.name}${roomModLog}.`, 'victory-msg');
        
        if (monster.hp <= 0) {
            monster.status = 'dead';
            addLogCompetitive(`💀 ¡Monstruo derrotado!`, 'victory-msg');
        }
    } else if (winner === 'monster') {
        let finalDamage = damage;
        if (hero.id === 'picaro' && hCard === 'green' && mCard === 'blue') {
            finalDamage = 1;
            addLogCompetitive(`🗡️ Pícaro desvía magia: solo recibe 1 daño.`, 'green-msg');
        }
        if (hero.id === 'alquimista') {
            monster.hp = Math.max(0, monster.hp - 2);
            addLogCompetitive(`🧪 Alquimista suelta ácido: inflige 2 de daño a ${monster.name}.`, 'green-msg');
            if (monster.hp <= 0) {
                monster.status = 'dead';
                addLogCompetitive(`💀 ¡Monstruo derrotado por el ácido!`, 'victory-msg');
            }
        }
        
        hero.hp = Math.max(0, hero.hp - finalDamage);
        addLogCompetitive(`💥 ${monster.name} inflige ${finalDamage} daño a ${hero.name}${roomModLog}.`, 'defeat-msg');
        
        if (hero.hp <= 0) {
            hero.status = 'dead';
            addLogCompetitive(`💀 ¡${hero.name} ha caído!`, 'defeat-msg');
        }
    } else {
        // Draw
        addLogCompetitive(`🛡️ Empate. Ninguno recibe daño directo.`, 'system-msg');
        if (hero.id === 'mago' && hCard === 'blue') {
            monster.hp = Math.max(0, monster.hp - 1);
            hero.runeActive = true;
            addLogCompetitive(`🔮 Mago Rúnico inflige 1 daño de rebote y carga su runa.`, 'blue-msg');
            if (monster.hp <= 0) {
                monster.status = 'dead';
                addLogCompetitive(`💀 ¡Monstruo derrotado por runas!`, 'victory-msg');
            }
        }
    }
    
    // Save selection for this turn
    hero.selectedCard = hCard;
    pState.roundsUsed++; // increment round count for this player
    
    renderCombatCharactersCompetitive();
    updateProgressTracksUI();
    
    // Switch to next control
    document.getElementById('btn-reveal-clash').classList.add('hidden');
    document.getElementById('btn-next-clash').classList.remove('hidden');
}

function setupNextClashCompetitive() {
    toggleActiveCombatPlayer();
}

function toggleActiveCombatPlayer() {
    const nextPlayer = gameState.activeCombatPlayer === 'A' ? 'B' : 'A';
    const nextState = nextPlayer === 'A' ? gameState.playerA : gameState.playerB;
    const currentState = gameState.activeCombatPlayer === 'A' ? gameState.playerA : gameState.playerB;
    
    // If both are dead or won, end game!
    if (gameState.playerA.status !== 'playing' && gameState.playerB.status !== 'playing') {
        endGameCompetitive();
        return;
    }
    
    // Check if next player is active/playing
    if (nextState.status === 'playing') {
        gameState.activeCombatPlayer = nextPlayer;
    }
    
    // Re-initialize combat round for player if they loaded a new room
    startActivePlayerCombatRound();
}

function endOfCombatRoundCompetitive() {
    const activeP = gameState.activeCombatPlayer;
    const pState = activeP === 'A' ? gameState.playerA : gameState.playerB;
    const opponent = activeP === 'A' ? gameState.playerB : gameState.playerA;
    
    const aliveHeroes = pState.heroes.filter(h => h.status === 'alive');
    const aliveMonsters = pState.monstersInRoom.filter(m => m.status === 'alive');
    
    if (aliveHeroes.length === 0) {
        // Player defeated
        pState.status = 'dead';
        addLogCompetitive(`💀 ¡[${pState.name}] se ha quedado sin héroes! Su incursión termina aquí.`, 'defeat-msg');
        toggleActiveCombatPlayer();
        return;
    }
    
    if (aliveMonsters.length === 0) {
        // Room cleared!
        pState.activeRoomIndex++;
        pState.monstersInRoom = null; // trigger next room setup
        
        if (pState.activeRoomIndex >= 3) {
            // Completed dungeon!
            pState.status = 'victory';
            addLogCompetitive(`🏆 ¡[${pState.name}] ha completado todas las salas de la mazmorra rival!`, 'victory-msg');
        } else {
            addLogCompetitive(`🚪 [${pState.name}] despeja la sala y avanza a la Habitación ${pState.activeRoomIndex + 1}.`, 'system-msg');
            opponent.dungeon[pState.activeRoomIndex].state = 'unlocked';
        }
        
        toggleActiveCombatPlayer();
        return;
    }
    
    // Reset cards selection for next round of combat
    pState.heroes.forEach(h => {
        if (h.status === 'alive') h.selectedCard = null;
    });
    
    // Toggle turn to rival
    toggleActiveCombatPlayer();
}

// --- LOGS & RENDERING HELPERS COMPETITIVE ---

function addLogCompetitive(msg, cssClass = '') {
    gameState.combatLog.push({ text: msg, css: cssClass });
    updateCombatLogsUI();
}

function updateCombatLogsUI() {
    const logDiv = document.getElementById('combat-log');
    if (!logDiv) return;
    logDiv.innerHTML = '';
    
    gameState.combatLog.forEach(l => {
        logDiv.innerHTML += `<p class="${l.css}">${l.text}</p>`;
    });
    logDiv.scrollTop = logDiv.scrollHeight;
}

function updateProgressTracksUI() {
    // Player A UI progress
    const trackA = document.getElementById('track-player-a');
    const progRoomA = document.getElementById('prog-room-a');
    const progTurnsA = document.getElementById('prog-turns-a');
    
    trackA.classList.toggle('active', gameState.activeCombatPlayer === 'A' && gameState.playerA.status === 'playing');
    
    if (gameState.playerA.status === 'victory') {
        progRoomA.innerText = "Mazmorra Superada ✅";
        progRoomA.style.color = "var(--success)";
    } else if (gameState.playerA.status === 'dead') {
        progRoomA.innerText = "Derrotado 💀";
        progRoomA.style.color = "var(--danger)";
    } else {
        progRoomA.innerText = `Sala ${gameState.playerA.activeRoomIndex + 1} / 3`;
        progRoomA.style.color = "var(--accent)";
    }
    progTurnsA.innerText = `${gameState.playerA.roundsUsed} Choques`;
    
    // Player B UI progress
    const trackB = document.getElementById('track-player-b');
    const progRoomB = document.getElementById('prog-room-b');
    const progTurnsB = document.getElementById('prog-turns-b');
    
    trackB.classList.toggle('active', gameState.activeCombatPlayer === 'B' && gameState.playerB.status === 'playing');
    
    if (gameState.playerB.status === 'victory') {
        progRoomB.innerText = "Mazmorra Superada ✅";
        progRoomB.style.color = "var(--success)";
    } else if (gameState.playerB.status === 'dead') {
        progRoomB.innerText = "Derrotado 💀";
        progRoomB.style.color = "var(--danger)";
    } else {
        progRoomB.innerText = `Sala ${gameState.playerB.activeRoomIndex + 1} / 3`;
        progRoomB.style.color = "var(--accent)";
    }
    progTurnsB.innerText = `${gameState.playerB.roundsUsed} Choques`;
}

function renderCombatCharactersCompetitive() {
    const activeP = gameState.activeCombatPlayer;
    const pState = activeP === 'A' ? gameState.playerA : gameState.playerB;
    
    // Render active player's heroes
    const heroesDiv = document.getElementById('combat-heroes-container');
    heroesDiv.innerHTML = '';
    
    pState.heroes.forEach((h, idx) => {
        const isActive = (idx === pState.activeHeroClashIndex) ? 'active' : '';
        const hpPercent = (h.hp / h.maxHp) * 100;
        
        heroesDiv.innerHTML += `
            <div class="combatant-card ${h.status} ${isActive}">
                <div class="combatant-meta">
                    <span class="combatant-name">${h.emoji} ${h.name}</span>
                    <span class="combatant-class-badge ${h.colorClass}">${h.class}</span>
                </div>
                <div class="hp-container">
                    <div class="hp-bar-outer">
                        <div class="hp-bar-inner" style="width: ${hpPercent}%;"></div>
                    </div>
                    <span class="hp-text">${h.hp}/${h.maxHp} HP</span>
                </div>
                <div style="font-size: 10px; color: var(--text-muted);">${h.runeActive ? '✨ Runa cargada (+1 daño)' : ''}</div>
            </div>
        `;
    });
    
    // Render monsters in current active room
    const enemiesDiv = document.getElementById('combat-enemies-container');
    enemiesDiv.innerHTML = '';
    
    if (pState.monstersInRoom) {
        pState.monstersInRoom.forEach((m, idx) => {
            const isTarget = (m.status === 'alive' && pState.monstersInRoom.find(x => x.status === 'alive') === m) ? 'active' : '';
            const hpPercent = (m.hp / m.maxHp) * 100;
            
            enemiesDiv.innerHTML += `
                <div class="combatant-card ${m.status} ${isTarget}">
                    <div class="combatant-meta">
                        <span class="combatant-name">${m.emoji} ${m.name}</span>
                    </div>
                    <div class="hp-container">
                        <div class="hp-bar-outer">
                            <div class="hp-bar-inner" style="width: ${hpPercent}%; background: var(--danger);"></div>
                        </div>
                        <span class="hp-text">${m.hp}/${m.maxHp} HP</span>
                    </div>
                    <span class="hp-text" style="font-size:9px; color:var(--text-muted);">${m.desc}</span>
                </div>
            `;
        });
    }
}

function healMostInjuredHeroCompetitive(playerState, amount) {
    let target = null;
    let maxInjury = 0;
    
    playerState.heroes.forEach(h => {
        if (h.status === 'alive') {
            const injury = h.maxHp - h.hp;
            if (injury > maxInjury) {
                maxInjury = injury;
                target = h;
            }
        }
    });
    
    if (target) {
        target.hp = Math.min(target.maxHp, target.hp + amount);
        addLogCompetitive(`💖 Clérigo de [${playerState.name}] sana a ${target.name} por ${amount} HP!`, 'green-msg');
    }
}

function getCardMarkupCompetitive(color, char) {
    const icon = color === 'red' ? '⚔️' : color === 'green' ? '🛡️' : '🔮';
    const name = color === 'red' ? 'Asalto' : color === 'green' ? 'Táctica' : 'Canalizar';
    return `
        <div class="clash-card-real ${color}">
            <div class="card-name-small">${name}</div>
            <div class="card-icon-big">${icon}</div>
            <div class="card-type-desc">${char.class || 'Monstruo'}</div>
        </div>
    `;
}

function getColorNameCompetitive(color) {
    if (color === 'red') return 'Asalto (Rojo)';
    if (color === 'green') return 'Táctica (Verde)';
    return 'Canalizar (Azul)';
}

function getAIChoice(character) {
    const prefs = character.aiPreference || ['red', 'green', 'blue'];
    return prefs[Math.floor(Math.random() * prefs.length)];
}

function getRandomAlive(list) {
    const alive = list.filter(c => c.status === 'alive');
    if (alive.length === 0) return null;
    return alive[Math.floor(Math.random() * alive.length)];
}

// --- WINNER EVALUATION ---

function endGameCompetitive() {
    showScreen('screen-gameover');
    
    const icon = document.getElementById('gameover-icon');
    const title = document.getElementById('gameover-title');
    const desc = document.getElementById('gameover-desc');
    
    const pA = gameState.playerA;
    const pB = gameState.playerB;
    
    // Evaluation Logic
    let winner = null; // 'A' or 'B' or 'tie'
    let reason = "";
    
    const roomsCompletedA = pA.status === 'victory' ? 3 : pA.activeRoomIndex;
    const roomsCompletedB = pB.status === 'victory' ? 3 : pB.activeRoomIndex;
    
    if (roomsCompletedA > roomsCompletedB) {
        winner = 'A';
        reason = `Supervivencia: El Jugador A completó ${roomsCompletedA} salas, mientras que el Jugador B solo completó ${roomsCompletedB}.`;
    } else if (roomsCompletedB > roomsCompletedA) {
        winner = 'B';
        reason = `Supervivencia: El Jugador B completó ${roomsCompletedB} salas, mientras que el Jugador A solo completó ${roomsCompletedA}.`;
    } else {
        // TIE in rooms completed. Compare rounds! (less rounds = more efficient)
        if (pA.roundsUsed < pB.roundsUsed) {
            winner = 'A';
            reason = `Eficiencia Táctica: Ambos completaron la misma cantidad de salas (${roomsCompletedA}), pero el Jugador A requirió menos turnos de combate (${pA.roundsUsed} vs ${pB.roundsUsed}).`;
        } else if (pB.roundsUsed < pA.roundsUsed) {
            winner = 'B';
            reason = `Eficiencia Táctica: Ambos completaron la misma cantidad de salas (${roomsCompletedB}), pero el Jugador B requirió menos turnos de combate (${pB.roundsUsed} vs ${pA.roundsUsed}).`;
        } else {
            // TIE in rounds. Compare remaining HP %
            const hpA = pA.heroes.reduce((sum, h) => sum + (h.status === 'alive' ? h.hp : 0), 0);
            const hpB = pB.heroes.reduce((sum, h) => sum + (h.status === 'alive' ? h.hp : 0), 0);
            
            if (hpA > hpB) {
                winner = 'A';
                reason = `Salud Restante: Ambos empataron en salas y turnos, pero los héroes del Jugador A conservaron más HP total (${hpA} HP vs ${hpB} HP).`;
            } else if (hpB > hpA) {
                winner = 'B';
                reason = `Salud Restante: Ambos empataron en salas y turnos, pero los héroes del Jugador B conservaron más HP total (${hpB} HP vs ${hpA} HP).`;
            } else {
                winner = 'tie';
                reason = `¡Empate absoluto! Ambos completaron ${roomsCompletedA} salas en ${pA.roundsUsed} choques exactos y terminaron con idéntico HP restante.`;
            }
        }
    }
    
    // UI details loading
    if (winner === 'A') {
        icon.innerText = '🏆';
        title.innerText = '¡Victoria del Jugador A!';
        desc.innerText = reason;
    } else if (winner === 'B') {
        icon.innerText = '🏆';
        title.innerText = '¡Victoria del Jugador B!';
        desc.innerText = reason;
    } else {
        icon.innerText = '🤝';
        title.innerText = '¡Doble Empate!';
        desc.innerText = reason;
    }
    
    const statsDiv = document.getElementById('game-stats');
    statsDiv.innerHTML = `
        <div class="stat-item" style="grid-column: 1 / span 2; text-align: center; font-weight: 700; color: #fff;">
            Comparativa Final de la Incursión
        </div>
        <div class="stat-item">
            <span class="stat-label">Salas Superadas - Jugador A</span>
            <span class="stat-val" style="color: var(--color-blue);">${roomsCompletedA} / 3</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Salas Superadas - Jugador B</span>
            <span class="stat-val" style="color: var(--accent);">${roomsCompletedB} / 3</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Turnos de Choque - Jugador A</span>
            <span class="stat-val" style="color: var(--color-blue);">${pA.roundsUsed}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Turnos de Choque - Jugador B</span>
            <span class="stat-val" style="color: var(--accent);">${pB.roundsUsed}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Estrategia del Calabozo A</span>
            <span class="stat-val" style="font-size:11px;">${pA.inv.plan}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Estrategia del Calabozo B</span>
            <span class="stat-val" style="font-size:11px;">${pB.inv.plan}</span>
        </div>
    `;
}

// Rules modal callbacks
function toggleRulesModal() {
    const modal = document.getElementById('rules-modal');
    modal.classList.toggle('hidden');
}

function closeRulesModalOnOuterClick(e) {
    if (e.target.id === 'rules-modal') {
        toggleRulesModal();
    }
}
