// Dados do dashboard
const dashboardData = {
    total: 12,
    atingidas: 4,
    emAndamento: 6,
    emAtraso: 2
};

// Função para definir data/hora atual nos campos
function setCurrentDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    // Definir data/hora atual em todos os campos de data/hora do evento
    const dateTimeFields = [
        'evolutionEventDateTime',
        'eventDateTime'
    ];
    
    dateTimeFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = currentDateTime;
        }
    });
}

// Variáveis globais para controlar gráficos
let chartsInitialized = false;
let progressChart = null;
let statusChart = null;
let timelineChart = null;

// Atualizar valores do dashboard
function updateDashboardValues() {
    document.getElementById('totalMetas').textContent = dashboardData.total;
    document.getElementById('metasAtingidas').textContent = dashboardData.atingidas;
    document.getElementById('metasAndamento').textContent = dashboardData.emAndamento;
    document.getElementById('metasAtraso').textContent = dashboardData.emAtraso;
}

// Função para inicializar abas
function initializeTabs() {
    console.log('Inicializando sistema de abas...');
    
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            console.log('Aba clicada:', tabName);

            // Remove active class from all tabs
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(content => {
                content.style.display = 'none';
            });

            // Show the selected tab content
            let targetTabId = '';
            if (tabName === 'dashboard') {
                targetTabId = 'dashboardTab';
            } else if (tabName === 'registros') {
                targetTabId = 'registros';
            }

            const targetTab = document.getElementById(targetTabId);
            console.log('Mostrando aba:', targetTabId, targetTab);

            if (targetTab) {
                targetTab.style.display = 'block';

                // Inicializar gráficos quando aba dashboard for ativada
                if (tabName === 'dashboard' && !chartsInitialized) {
                    setTimeout(() => {
                        initializeCharts();
                        chartsInitialized = true;
                    }, 100);
                }
            } else {
                console.error('Aba não encontrada:', targetTabId);
            }
        });
    });
}

// Inicializar gráficos
function initializeCharts() {
    console.log('Inicializando gráficos...');
    try {
        initProgressChart();
        initStatusChart();
        initTimelineChart();
        console.log('Gráficos inicializados com sucesso');
    } catch (error) {
        console.error('Erro ao inicializar gráficos:', error);
    }
}

// Gráfico Gauge (Progresso Geral)
function initProgressChart() {
    console.log('Criando gráfico gauge...');
    const gaugeElement = document.getElementById('gaugeChart');
    
    if (!gaugeElement) {
        console.error('Elemento gaugeChart não encontrado');
        return;
    }

    // Destruir gráfico existente se houver
    if (progressChart) {
        progressChart.destroy();
    }

    const ctx = gaugeElement.getContext('2d');
    const progressPercentage = Math.round((dashboardData.atingidas / dashboardData.total) * 100);

    progressChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [progressPercentage, 100 - progressPercentage],
                backgroundColor: ['#28CD59', '#E4E4E4'],
                borderWidth: 0,
                cutout: '80%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: false
                }
            },
            animation: {
                animateRotate: true,
                duration: 1000,
                easing: 'easeOutQuart'
            }
        },
        plugins: [{
            afterDraw: function(chart) {
                const width = chart.width;
                const height = chart.height;
                const ctx = chart.ctx;

                ctx.save();
                const fontSize = Math.min(width, height) / 8;
                ctx.font = `bold ${fontSize}px Inter`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#2B2B2B';

                const text = `${progressPercentage}%`;
                const textX = width / 2;
                const textY = height / 2;

                ctx.fillText(text, textX, textY);

                // Subtítulo
                ctx.font = `normal ${fontSize * 0.5}px Inter`;
                ctx.fillStyle = '#8D8D8D';
                const subtitle = 'Metas Atingidas';
                const subtitleY = textY + fontSize * 0.8;

                ctx.fillText(subtitle, textX, subtitleY);
                ctx.restore();
            }
        }]
    });
}

// Gráfico de Pizza (Distribuição por Status)
function initStatusChart() {
    console.log('Criando gráfico de pizza...');
    const pieElement = document.getElementById('pieChart');
    
    if (!pieElement) {
        console.error('Elemento pieChart não encontrado');
        return;
    }

    // Destruir gráfico existente se houver
    if (statusChart) {
        statusChart.destroy();
    }

    const ctx = pieElement.getContext('2d');

    statusChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Atingidas', 'Em Andamento', 'Em Atraso'],
            datasets: [{
                data: [dashboardData.atingidas, dashboardData.emAndamento, dashboardData.emAtraso],
                backgroundColor: ['#28CD59', '#007AFF', '#FF3B30'],
                borderWidth: 2,
                borderColor: '#FFFFFF'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            family: 'Inter',
                            size: 12
                        },
                        color: '#2B2B2B',
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const percentage = Math.round((value / dashboardData.total) * 100);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 800,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Gráfico de Barras (Evolução Temporal)
function initTimelineChart() {
    console.log('Criando gráfico de barras...');
    const barElement = document.getElementById('barChart');
    
    if (!barElement) {
        console.error('Elemento barChart não encontrado');
        return;
    }

    // Destruir gráfico existente se houver
    if (timelineChart) {
        timelineChart.destroy();
    }

    const ctx = barElement.getContext('2d');

    timelineChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
            datasets: [
                {
                    label: 'Metas Atingidas',
                    data: [2, 3, 1, 4, 3, 4],
                    backgroundColor: '#28CD59',
                    borderRadius: 4
                },
                {
                    label: 'Em Andamento',
                    data: [8, 7, 9, 6, 7, 6],
                    backgroundColor: '#007AFF',
                    borderRadius: 4
                },
                {
                    label: 'Em Atraso',
                    data: [2, 2, 2, 2, 2, 2],
                    backgroundColor: '#FF3B30',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        font: {
                            family: 'Inter',
                            size: 12
                        },
                        color: '#2B2B2B'
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: 'Inter',
                            size: 11
                        },
                        color: '#8D8D8D'
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#E4E4E4'
                    },
                    ticks: {
                        font: {
                            family: 'Inter',
                            size: 11
                        },
                        color: '#8D8D8D'
                    }
                }
            },
            animation: {
                duration: 800,
                easing: 'easeOutQuart',
                delay: (context) => {
                    let delay = 0;
                    if (context.type === 'data' && context.mode === 'default') {
                        delay = context.dataIndex * 100;
                    }
                    return delay;
                }
            }
        }
    });
}

// Cards Expansíveis - Funcionalidade
function initializeExpandableCards() {
    document.querySelectorAll('.record-header').forEach(header => {
        header.addEventListener('click', (e) => {
            // Não expandir se clicou em um botão de ação
            if (e.target.closest('.record-actions button')) return;

            const card = header.closest('.record-card');
            const isExpanded = card.classList.contains('expanded');
            
            // Colapsar todos os outros cards
            document.querySelectorAll('.record-card.expanded').forEach(otherCard => {
                if (otherCard !== card) {
                    otherCard.classList.remove('expanded');
                }
            });
            
            // Toggle do card atual
            card.classList.toggle('expanded', !isExpanded);
        });
    });
}

// Modal functionality
function initializeModals() {
    console.log('Inicializando modais...');
    
    // Evolution Modal
    const evolutionModal = document.getElementById('evolutionModal');
    const newEvolutionBtn = document.getElementById('newEvolutionBtn');
    const closeModal = document.getElementById('closeModal');
    const cancelEvolution = document.getElementById('cancelEvolution');
    const suspendGoal = document.getElementById('suspendGoal');
    const currentStateSelect = document.getElementById('currentState');
    const targetSelect = document.getElementById('target');
    const statusIndicator = document.getElementById('statusIndicator');
    const resolveGoalModal = document.getElementById('resolveGoalModal');
    
    let currentGoalStatus = 'active'; // active, suspended, resolved

    if (newEvolutionBtn) {
        newEvolutionBtn.addEventListener('click', () => {
            console.log('Abrindo modal de confirmação para novo resultado/meta...');
            // Abrir modal de confirmação para importar metas dos diagnósticos
            const importGoalsModal = document.getElementById('importGoalsModal');
            if (importGoalsModal) {
                importGoalsModal.style.display = 'flex';
            }
        });
    } else {
        console.error('Botão newEvolutionBtn não encontrado!');
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            evolutionModal.style.display = 'none';
        });
    }

    if (cancelEvolution) {
        cancelEvolution.addEventListener('click', () => {
            evolutionModal.style.display = 'none';
        });
    }

    // Suspend Goal functionality
    if (suspendGoal) {
        suspendGoal.addEventListener('click', () => {
            if (confirm('Deseja realmente suspender esta meta?')) {
                currentGoalStatus = 'suspended';
                updateSuspendButton();
                showToast('Meta suspensa temporariamente', 'info');
                evolutionModal.style.display = 'none';
            }
        });
    }

    // Validation for goal completion
    function checkGoalCompletion() {
        const currentState = currentStateSelect ? currentStateSelect.value : '';
        const target = targetSelect ? targetSelect.value : '';
        
        console.log('Checking goal completion:', currentState, target);
        
        if (currentState && target && currentState === target) {
            console.log('Goal completed!');
            showStatusIndicator();
            // Show resolve goal modal after a short delay
            setTimeout(() => {
                showResolveGoalModal();
            }, 800);
        } else {
            hideStatusIndicator();
        }
    }

    if (currentStateSelect) {
        currentStateSelect.addEventListener('change', checkGoalCompletion);
    }

    if (targetSelect) {
        targetSelect.addEventListener('change', checkGoalCompletion);
    }

    // Initialize button state
    updateSuspendButton();

    function updateSuspendButton() {
        if (suspendGoal) {
            suspendGoal.disabled = (currentGoalStatus === 'suspended');
            if (currentGoalStatus === 'suspended') {
                suspendGoal.textContent = 'Meta Suspensa';
                suspendGoal.style.opacity = '0.6';
            } else {
                suspendGoal.textContent = 'Suspender Meta';
                suspendGoal.style.opacity = '1';
            }
        }
    }

    function showStatusIndicator() {
        if (statusIndicator) {
            statusIndicator.style.display = 'block';
        }
    }

    function hideStatusIndicator() {
        if (statusIndicator) {
            statusIndicator.style.display = 'none';
        }
    }

    function showResolveGoalModal() {
        const result = document.getElementById('result').value;
        const indicator = document.getElementById('indicator').value;
        const target = document.getElementById('target').value;
        
        if (result && indicator && target) {
            document.getElementById('resolveResult').textContent = result;
            document.getElementById('resolveIndicator').textContent = indicator;
            document.getElementById('resolveTarget').textContent = `${target} (${getStateDescription(target)})`;
            
            if (resolveGoalModal) {
                resolveGoalModal.style.display = 'flex';
            }
        }
    }

    // Resolve Goal Modal functionality
    const closeResolveModal = document.getElementById('closeResolveModal');
    const cancelResolve = document.getElementById('cancelResolve');
    const confirmResolve = document.getElementById('confirmResolve');

    if (closeResolveModal) {
        closeResolveModal.addEventListener('click', () => {
            resolveGoalModal.style.display = 'none';
        });
    }

    if (cancelResolve) {
        cancelResolve.addEventListener('click', () => {
            resolveGoalModal.style.display = 'none';
        });
    }

    if (confirmResolve) {
        confirmResolve.addEventListener('click', () => {
            currentGoalStatus = 'resolved';
            updateSuspendButton();
            showToast('Meta marcada como resolvida!', 'success');
            resolveGoalModal.style.display = 'none';
            evolutionModal.style.display = 'none';
        });
    }

    // Form submission handler
    const evolutionForm = document.getElementById('evolutionForm');
    if (evolutionForm) {
        evolutionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const result = document.getElementById('result').value;
            const indicator = document.getElementById('indicator').value;
            const currentState = document.getElementById('currentState').value;
            const target = document.getElementById('target').value;
            const evolution = document.getElementById('evolution').value;
            
            console.log('Form submitted:', {result, indicator, currentState, target, evolution});
            showToast('Evolução salva com sucesso!', 'success');
            evolutionModal.style.display = 'none';
        });
    }

    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === evolutionModal) {
            evolutionModal.style.display = 'none';
        }
        if (event.target === resolveGoalModal) {
            resolveGoalModal.style.display = 'none';
        }
    });
}

// Helper function for state descriptions
function getStateDescription(value) {
    const descriptions = {
        '1': 'Nenhum',
        '2': 'Leve',
        '3': 'Moderado',
        '4': 'Substancial',
        '5': 'Total'
    };
    return descriptions[value] || value;
}

// Função para converter data/hora do título do card para formato datetime-local
function parseDateTimeFromTitle(title) {
    // Exemplo: "05/06/2025 - 10:15" extrair desta string
    const match = title.match(/(\d{2}\/\d{2}\/\d{4})\s*-\s*(\d{2}:\d{2})/);
    if (match) {
        const [, dateStr, timeStr] = match;
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}T${timeStr}`;
    }
    return null;
}

// Copy Record functionality
function initializeCopyRecord() {
    console.log('Inicializando funcionalidade de cópia...');
    
    const copyModal = document.getElementById('copyRecordModal');
    const closeCopyModal = document.getElementById('closeCopyModal');
    const cancelCopy = document.getElementById('cancelCopy');
    const confirmRecord = document.getElementById('confirmRecord');
    const saveRecord = document.getElementById('saveRecord');

    // Dados de exemplo para os registros
    const recordsData = {
        '1': {
            title: '06/06/2025 - 14:30',
            goals: [
                {
                    goal: 'Controle da dor',
                    indicator: 'Relato de dor',
                    targetGoal: '5',
                    currentGoal: '5',
                    observations: 'Paciente relatou ausência de dor nas últimas 72h',
                    status: 'atingida'
                },
                {
                    goal: 'Mobilidade física',
                    indicator: 'Deambulação',
                    targetGoal: '3',
                    currentGoal: '2',
                    observations: 'Primeiro dia conseguiu caminhar até o banheiro com auxílio',
                    status: 'em-andamento'
                }
            ]
        },
        '2': {
            title: '05/06/2025 - 10:15',
            goals: [
                {
                    goal: 'Autoconceito melhorado',
                    indicator: 'Expressão de autoestima',
                    targetGoal: '3',
                    currentGoal: '3',
                    observations: 'Paciente demonstrou maior confiança',
                    status: 'atingida'
                },
                {
                    goal: 'Controle da ansiedade',
                    indicator: 'Relato de tensão',
                    targetGoal: '2',
                    currentGoal: '2',
                    observations: 'Redução dos episódios de ansiedade',
                    status: 'atingida'
                }
            ]
        },
        '3': {
            title: '01/06/2025 - 14:00',
            goals: [
                {
                    goal: 'Mobilidade física',
                    indicator: 'Movimento articular',
                    targetGoal: '3',
                    currentGoal: '1',
                    observations: 'Quadro febril controlado, retomar exercícios',
                    status: 'atrasado'
                },
                {
                    goal: 'Hidratação',
                    indicator: 'Ingesta hídrica',
                    targetGoal: '4',
                    currentGoal: '3',
                    observations: 'Mantém ingesta de 1.8L/dia',
                    status: 'em-andamento'
                },
                {
                    goal: 'Controle da glicemia',
                    indicator: 'Nível de glicose',
                    targetGoal: '4',
                    currentGoal: '2',
                    observations: 'Meta suspensa temporariamente devido a mudança no tratamento',
                    status: 'suspenso'
                }
            ]
        }
    };

    // Event listeners para botões de copiar
    document.addEventListener('click', (e) => {
        const copyButton = e.target.closest('.btn-copy-record');
        if (copyButton) {
            e.stopPropagation();
            const recordId = copyButton.getAttribute('data-record-id');
            const recordData = recordsData[recordId];
            
            // Verificar se é um card salvo (edição) ou confirmado (cópia)
            const recordCard = copyButton.closest('.record-card');
            const isSavedRecord = recordCard && recordCard.classList.contains('salvo');

            console.log('Clicado em copiar registro:', recordId, recordData, 'É card salvo:', isSavedRecord);

            if (recordData) {
                openCopyModal(recordData, isSavedRecord);
            } else {
                console.error('No record data found for ID:', recordId);
                showToast('Erro: Dados do registro não encontrados', 'error');
            }
            return;
        }

        // Event listener para botão "Evoluir"
        const evolveButton = e.target.closest('.btn-evoluir');
        if (evolveButton) {
            e.stopPropagation();
            console.log('Abrindo modal de nova evolução...');
            
            // Resetar formulário
            const evolutionForm = document.getElementById('evolutionForm');
            if (evolutionForm) {
                evolutionForm.reset();
            }
            
            // Definir data/hora atual
            setCurrentDateTime();
            
            // Abrir modal de evolução
            const evolutionModal = document.getElementById('evolutionModal');
            if (evolutionModal) {
                evolutionModal.style.display = 'flex';
            }
            return;
        }

        // Event listener unificado para todas as ações dos botões
        const actionButton = e.target.closest('[data-action]');
        if (actionButton) {
            e.stopPropagation();
            const action = actionButton.getAttribute('data-action');
            const recordId = actionButton.getAttribute('data-record-id');
            
            if (!recordId) {
                console.error('Record ID não encontrado para ação:', action);
                showToast('Erro: ID do documento não encontrado', 'error');
                return;
            }
            
            console.log(`Executando ação "${action}" para registro:`, recordId);
            
            switch (action) {
                case 'sign':
                    signDigitally(recordId);
                    break;
                case 'validate':
                    validateSignature(recordId);
                    break;
                case 'suspend':
                    suspendRecord(recordId);
                    break;
                default:
                    console.warn('Ação não reconhecida:', action);
            }
            return;
        }

        // Event listener para botões de suspender meta
        const suspendButton = e.target.closest('.btn-suspend-goal');
        if (suspendButton && !suspendButton.disabled) {
            e.stopPropagation();
            const goalIndex = suspendButton.getAttribute('data-goal-index');
            const row = suspendButton.closest('tr');
            const statusCell = row.querySelector('td:last-child');
            
            // Verificar se a meta já está resolvida
            const currentStatus = statusCell.getAttribute('data-status');
            if (currentStatus === 'Resolvido') {
                showToast('Não é possível suspender uma meta já resolvida!', 'error');
                return;
            }
            
            if (confirm('Deseja realmente suspender esta meta?')) {
                suspendButton.disabled = true;
                suspendButton.style.opacity = '0.5';
                suspendButton.setAttribute('data-status', 'suspenso');
                
                // Atualizar status na coluna de status
                if (statusCell) {
                    statusCell.textContent = 'Suspenso';
                    statusCell.className = 'status-suspenso';
                    statusCell.setAttribute('data-status', 'Suspenso');
                    
                    // Adicionar classe visual à linha
                    row.classList.remove('row-em-andamento', 'row-atrasado', 'row-resolvido');
                    row.classList.add('row-suspenso');
                }
                
                showToast('Meta suspensa com sucesso!', 'success');
            }
        }
    });

    // Event listeners para fechar modal
    if (closeCopyModal) {
        closeCopyModal.addEventListener('click', () => {
            copyModal.style.display = 'none';
        });
    }

    if (cancelCopy) {
        cancelCopy.addEventListener('click', () => {
            copyModal.style.display = 'none';
        });
    }

    if (saveRecord) {
        saveRecord.addEventListener('click', () => {
            showToast('Novo documento salvo como rascunho!', 'success');
            copyModal.style.display = 'none';
        });
    }

    if (confirmRecord) {
        confirmRecord.addEventListener('click', () => {
            createConfirmedRecord(copyModal);
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === copyModal) {
            copyModal.style.display = 'none';
        }
    });
}

// Função para abrir modal de cópia
function openCopyModal(recordData, isSavedRecord = false) {
    console.log('Abrindo modal de cópia com dados:', recordData, 'É edição:', isSavedRecord);
    
    const copyModal = document.getElementById('copyRecordModal');
    const copyGoalsBody = document.getElementById('copyGoalsBody');
    const copySourceTitle = document.getElementById('copySourceTitle');
    const eventDateTimeInput = document.getElementById('eventDateTime');

    if (copySourceTitle) {
        copySourceTitle.textContent = recordData.title;
    }
    
    // Configurar data e hora baseado no tipo de operação
    if (isSavedRecord) {
        // Card salvo: usar data/hora original do card
        const originalDateTime = parseDateTimeFromTitle(recordData.title);
        if (eventDateTimeInput && originalDateTime) {
            eventDateTimeInput.value = originalDateTime;
        }
        // Marcar que é edição de card salvo para validação posterior
        copyModal.setAttribute('data-editing-saved', 'true');
        copyModal.setAttribute('data-original-datetime', originalDateTime || '');
    } else {
        // Card confirmado: usar data/hora atual
        setCurrentDateTime();
        copyModal.removeAttribute('data-editing-saved');
        copyModal.removeAttribute('data-original-datetime');
    }

    // Limpar tabela
    if (copyGoalsBody) {
        copyGoalsBody.innerHTML = '';
    } else {
        console.error('copyGoalsBody element not found');
        return;
    }

    // Preencher tabela com dados do registro
    recordData.goals.forEach((goal, index) => {
        const row = document.createElement('tr');
        row.setAttribute('data-copy-row', index);

        // Determinar status inicial baseado nos dados
        let initialStatus = 'Em andamento';
        let statusClass = 'status-em-andamento';

        if (goal.status === 'atingida' || goal.currentGoal === goal.targetGoal) {
            initialStatus = 'Resolvido';
            statusClass = 'status-resolvido';
        } else if (goal.status === 'atrasado') {
            initialStatus = 'Em atraso';
            statusClass = 'status-atrasado';
        } else if (goal.status === 'suspenso') {
            initialStatus = 'Suspenso';
            statusClass = 'status-suspenso';
        }

        row.innerHTML = `
            <td class="editable-cell">
                <input type="text" class="editable-input required-field" value="${goal.indicator}" data-field="indicator">
            </td>
            <td class="editable-cell">
                <select class="form-select required-field" data-field="meta">
                    <option value="">Selecione...</option>
                    <option value="1" ${goal.targetGoal === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                    <option value="2" ${goal.targetGoal === '2' ? 'selected' : ''}>2 (Leve)</option>
                    <option value="3" ${goal.targetGoal === '3' ? 'selected' : ''}>3 (Moderado)</option>
                    <option value="4" ${goal.targetGoal === '4' ? 'selected' : ''}>4 (Substancial)</option>
                    <option value="5" ${goal.targetGoal === '5' ? 'selected' : ''}>5 (Total)</option>
                </select>
            </td>
            <td class="editable-cell">
                <select class="form-select required-field" data-field="metaAtual">
                    <option value="">Selecione...</option>
                    <option value="1" ${goal.currentGoal === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                    <option value="2" ${goal.currentGoal === '2' ? 'selected' : ''}>2 (Leve)</option>
                    <option value="3" ${goal.currentGoal === '3' ? 'selected' : ''}>3 (Moderado)</option>
                    <option value="4" ${goal.currentGoal === '4' ? 'selected' : ''}>4 (Substancial)</option>
                    <option value="5" ${goal.currentGoal === '5' ? 'selected' : ''}>5 (Total)</option>
                </select>
            </td>
            <td class="editable-cell">
                <input type="text" class="form-input" value="${goal.observations || ''}" data-field="observations">
            </td>
            <td class="action-cell">
                <button class="btn-suspend-goal" data-goal-index="${index}" data-status="${goal.status}" title="Suspender Meta" ${goal.status === 'suspenso' ? 'disabled' : ''}>
                    <span class="material-symbols-outlined">disabled_by_default</span>
                </button>
            </td>
            <td class="${statusClass}" data-status="${initialStatus}">${initialStatus}</td>
        `;
        copyGoalsBody.appendChild(row);
    });

    // Abrir modal
    if (copyModal) {
        copyModal.style.display = 'flex';
        
        // Adicionar event listeners para monitorar mudanças nos selects
        setTimeout(() => {
            setupGoalStatusCheck();
        }, 100);
    }
}

// Função para configurar verificação automática do status das metas
function setupGoalStatusCheck() {
    const copyModal = document.getElementById('copyRecordModal');
    if (!copyModal) return;
    
    // Selecionar todos os selects de meta e estado atual
    const rows = copyModal.querySelectorAll('tbody tr');
    
    rows.forEach((row, index) => {
        const metaSelect = row.querySelector('[data-field="meta"]');
        const estadoAtualSelect = row.querySelector('[data-field="metaAtual"]');
        const statusCell = row.querySelector('td:last-child');
        
        if (metaSelect && estadoAtualSelect && statusCell) {
            // Função para verificar e atualizar status
            const checkAndUpdateStatus = () => {
                const metaValue = metaSelect.value;
                const estadoAtualValue = estadoAtualSelect.value;
                
                if (metaValue && estadoAtualValue && metaValue === estadoAtualValue) {
                    // Atualizar para resolvido
                    statusCell.textContent = 'Resolvido';
                    statusCell.className = 'status-resolvido';
                    statusCell.setAttribute('data-status', 'Resolvido');
                    
                    // Adicionar classe visual à linha
                    row.classList.remove('row-em-andamento', 'row-atrasado', 'row-suspenso');
                    row.classList.add('row-resolvido');
                    
                    // Desabilitar botão de suspender se existir
                    const suspendBtn = row.querySelector('.btn-suspend-goal');
                    if (suspendBtn) {
                        suspendBtn.disabled = true;
                        suspendBtn.style.opacity = '0.5';
                    }
                    
                    console.log(`Meta ${index + 1} marcada como resolvida automaticamente`);
                } else if (metaValue && estadoAtualValue && metaValue !== estadoAtualValue) {
                    // Se não são iguais, voltar para "Em andamento" (se não estava suspensa)
                    const currentStatus = statusCell.getAttribute('data-status');
                    if (currentStatus !== 'Suspenso') {
                        statusCell.textContent = 'Em Andamento';
                        statusCell.className = 'status-em-andamento';
                        statusCell.setAttribute('data-status', 'Em Andamento');
                        
                        // Remover classes visuais da linha
                        row.classList.remove('row-resolvido', 'row-atrasado', 'row-suspenso');
                        row.classList.add('row-em-andamento');
                        
                        // Reabilitar botão de suspender se existir
                        const suspendBtn = row.querySelector('.btn-suspend-goal');
                        if (suspendBtn && currentStatus !== 'Suspenso') {
                            suspendBtn.disabled = false;
                            suspendBtn.style.opacity = '1';
                        }
                    }
                }
            };
            
            // Adicionar event listeners
            metaSelect.addEventListener('change', checkAndUpdateStatus);
            estadoAtualSelect.addEventListener('change', checkAndUpdateStatus);
            
            // Verificar status inicial
            checkAndUpdateStatus();
        }
    });
}

// Função para criar um novo documento confirmado ou atualizar status de documento salvo
function createConfirmedRecord(copyModal) {
    const rows = copyModal.querySelectorAll('tbody tr');
    const collectedGoals = [];
    const isEditingSaved = copyModal.getAttribute('data-editing-saved') === 'true';
    const originalDateTime = copyModal.getAttribute('data-original-datetime') || '';
    const eventDateTimeInput = copyModal.querySelector('#eventDateTime');
    const justificationInput = copyModal.querySelector('#retroactiveJustification');
    
    // Verificar se mudou a data/hora e justificativa é obrigatória
    if (isEditingSaved && eventDateTimeInput) {
        const currentInputValue = eventDateTimeInput.value;
        const originalValue = originalDateTime;
        
        if (currentInputValue !== originalValue) {
            // Data/hora foi alterada, justificativa é obrigatória
            if (!justificationInput || !justificationInput.value.trim()) {
                showToast('Justificativa é obrigatória quando a data/hora é alterada!', 'error');
                return;
            }
        }
    }
    
    // Coletar dados de cada linha
    rows.forEach((row, index) => {
        const indicatorInput = row.querySelector('[data-field="indicator"]');
        const metaSelect = row.querySelector('[data-field="meta"]');
        const estadoAtualSelect = row.querySelector('[data-field="metaAtual"]');
        const observationsInput = row.querySelector('[data-field="observations"]');
        const statusCell = row.querySelector('td:last-child');
        
        if (indicatorInput && metaSelect && estadoAtualSelect && statusCell) {
            const goal = {
                indicator: indicatorInput.value || '',
                meta: metaSelect.value || '',
                estadoAtual: estadoAtualSelect.value || '',
                observations: observationsInput ? observationsInput.value || '' : '',
                status: statusCell.getAttribute('data-status') || statusCell.textContent
            };
            
            // Só adicionar se tiver dados básicos preenchidos
            if (goal.indicator.trim() && goal.meta && goal.estadoAtual) {
                collectedGoals.push(goal);
            }
        }
    });
    
    if (collectedGoals.length === 0) {
        showToast('Preencha pelo menos uma meta para confirmar o documento!', 'error');
        return;
    }
    
    if (isEditingSaved) {
        // Editando card salvo: atualizar o card existente para "confirmado"
        const existingSavedCard = document.querySelector('.record-card.salvo');
        
        if (existingSavedCard) {
            // Atualizar status para "confirmado"
            existingSavedCard.classList.remove('salvo');
            existingSavedCard.classList.add('confirmed');
            
            // Atualizar status no meta
            const statusSpan = existingSavedCard.querySelector('.record-status');
            if (statusSpan) {
                statusSpan.textContent = 'Confirmado';
                statusSpan.className = 'record-status confirmado';
            }
            
            // Atualizar data/hora se foi alterada
            if (eventDateTimeInput && eventDateTimeInput.value) {
                const eventDate = new Date(eventDateTimeInput.value);
                const eventFormattedDate = eventDate.toLocaleDateString('pt-BR');
                const eventFormattedTime = eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                const eventDateTime = `${eventFormattedDate} - ${eventFormattedTime}`;
                
                const titleElement = existingSavedCard.querySelector('.record-title');
                if (titleElement) {
                    titleElement.textContent = `Evolução do dia ${eventDateTime}`;
                }
            }
            
            // Atualizar botões de ação para o padrão dos cards confirmados
            const recordActions = existingSavedCard.querySelector('.record-actions');
            if (recordActions) {
                const recordId = existingSavedCard.getAttribute('data-record-id');
                recordActions.innerHTML = `
                    <button class="btn-action" title="Imprimir">
                        <span class="material-symbols-outlined">print</span>
                    </button>
                    <button class="btn-action btn-copy-record" title="Manter (Copiar)" data-record-id="${recordId}">
                        <span class="material-symbols-outlined">content_copy</span>
                    </button>
                    <button class="btn-action" title="Assinar Digitalmente" data-action="sign" data-record-id="${recordId}">
                        <span class="material-symbols-outlined">signature</span>
                    </button>
                    <button class="btn-action" title="Suspender Documento" data-action="suspend" data-record-id="${recordId}">
                        <span class="material-symbols-outlined">contract_delete</span>
                    </button>
                    <span class="material-icons expand-icon">expand_more</span>
                `;
            }
            
            // Atualizar conteúdo da tabela com os novos dados
            const goalsTable = existingSavedCard.querySelector('.goals-table tbody');
            if (goalsTable) {
                goalsTable.innerHTML = '';
                
                collectedGoals.forEach(goal => {
                    let statusClass = 'status-progress';
                    let statusText = 'Em Andamento';
                    
                    if (goal.status === 'Resolvido') {
                        statusClass = 'status-completed';
                        statusText = 'Resolvida';
                    } else if (goal.status === 'Suspenso') {
                        statusClass = 'status-suspended';
                        statusText = 'Suspensa';
                    } else if (goal.status === 'Em Atraso') {
                        statusClass = 'status-delayed';
                        statusText = 'Em Atraso';
                    }
                    
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${goal.indicator}</td>
                        <td>Definição baseada no indicador</td>
                        <td>${getStateDescription(goal.estadoAtual)}</td>
                        <td>${goal.meta}</td>
                        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                        <td>${goal.observations}</td>
                    `;
                    goalsTable.appendChild(row);
                });
            }
            
            showToast('Documento atualizado e confirmado!', 'success');
        }
    } else {
        // Criando cópia de card confirmado: criar novo documento
        const newRecordId = 'record_' + Date.now();
        const currentDate = new Date();
        const formattedDate = currentDate.toLocaleDateString('pt-BR');
        const formattedTime = currentDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        // Obter data e hora do evento do modal se disponível
        let eventDateTime = '';
        if (eventDateTimeInput && eventDateTimeInput.value) {
            const eventDate = new Date(eventDateTimeInput.value);
            const eventFormattedDate = eventDate.toLocaleDateString('pt-BR');
            const eventFormattedTime = eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            eventDateTime = `${eventFormattedDate} - ${eventFormattedTime}`;
        } else {
            eventDateTime = `${formattedDate} - ${formattedTime}`;
        }
        
        createNewRecordCard({
            id: newRecordId,
            title: `Evolução do dia ${eventDateTime}`,
            author: 'Enf. Sistema',
            goals: collectedGoals,
            status: 'confirmado'
        });
        
        showToast('Novo documento criado e confirmado!', 'success');
    }
    
    copyModal.style.display = 'none';
}

// Função para criar um novo card de registro na interface
function createNewRecordCard(recordData) {
    const recordsContainer = document.getElementById('recordsContainer');
    if (!recordsContainer) return;
    
    const newCard = document.createElement('div');
    newCard.className = 'record-card confirmed';
    newCard.setAttribute('data-record-id', recordData.id);
    
    // Gerar HTML das metas
    const goalsHtml = recordData.goals.map(goal => {
        let statusClass = 'status-progress';
        let statusText = 'Em Andamento';
        
        if (goal.status === 'Resolvido') {
            statusClass = 'status-completed';
            statusText = 'Resolvida';
        } else if (goal.status === 'Suspenso') {
            statusClass = 'status-suspended';
            statusText = 'Suspensa';
        } else if (goal.status === 'Em Atraso') {
            statusClass = 'status-delayed';
            statusText = 'Em Atraso';
        }
        
        return `
            <tr>
                <td>${goal.indicator}</td>
                <td>${getStateDescription(goal.meta)}</td>
                <td>${getStateDescription(goal.estadoAtual)}</td>
                <td>${goal.meta}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${goal.observations}</td>
            </tr>
        `;
    }).join('');
    
    newCard.innerHTML = `
        <div class="record-header">
            <div class="record-info">
                <div class="record-title">${recordData.title}</div>
                <div class="record-meta">
                    Registrado por: ${recordData.author} • ${recordData.goals.length} meta(s) •
                    <span class="record-status confirmado">Confirmado</span>
                </div>
            </div>
            <div class="record-actions">
                <button class="btn-action" title="Imprimir">
                    <span class="material-symbols-outlined">print</span>
                </button>
                <button class="btn-action btn-copy-record" title="Manter (Copiar)" data-record-id="${recordData.id}">
                    <span class="material-symbols-outlined">content_copy</span>
                </button>
                <button class="btn-action" title="Assinar Digitalmente" data-action="sign" data-record-id="${recordData.id}">
                    <span class="material-symbols-outlined">signature</span>
                </button>
                <button class="btn-action" title="Suspender Documento" data-action="suspend" data-record-id="${recordData.id}">
                    <span class="material-symbols-outlined">contract_delete</span>
                </button>
                <span class="material-icons expand-icon">expand_more</span>
            </div>
        </div>
        <div class="record-content">
            <table class="goals-table table">
                <thead>
                    <tr>
                        <th>Indicador</th>
                        <th>Meta Definida</th>
                        <th>Estado Atual</th>
                        <th>Meta</th>
                        <th>Status</th>
                        <th>Observações</th>
                    </tr>
                </thead>
                <tbody>
                    ${goalsHtml}
                </tbody>
            </table>
        </div>
    `;
    
    // Inserir no início da lista (mais recente primeiro)
    recordsContainer.insertBefore(newCard, recordsContainer.firstChild);
    
    // Reativar funcionalidade de expansão para o novo card
    const header = newCard.querySelector('.record-header');
    header.addEventListener('click', (e) => {
        // Não expandir se clicou em um botão de ação
        if (e.target.closest('.record-actions button')) return;

        const card = header.closest('.record-card');
        const isExpanded = card.classList.contains('expanded');
        
        // Colapsar todos os outros cards
        document.querySelectorAll('.record-card.expanded').forEach(otherCard => {
            if (otherCard !== card) {
                otherCard.classList.remove('expanded');
            }
        });
        
        // Toggle do card atual
        card.classList.toggle('expanded', !isExpanded);
    });
}

// Toast de notificação
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let backgroundColor = '#007AFF'; // info
    if (type === 'success') backgroundColor = '#28CD59';
    if (type === 'error') backgroundColor = '#FF3B30';

    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 12px 16px;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        font-size: 14px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    toast.textContent = message;

    document.body.appendChild(toast);

    // Animação de entrada
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 100);

    // Remover após 3 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Print functionality
function initializePrintFunctionality() {
    const printBtn = document.getElementById('printBtn');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }
}

// Print specific record
function printRecord(recordId) {
    console.log('Imprimindo registro:', recordId);
    showToast('Preparando documento para impressão...', 'info');
    
    // Simular preparação de impressão
    setTimeout(() => {
        showToast('Documento enviado para impressão', 'success');
        // Aqui você implementaria a lógica real de impressão
    }, 1500);
}

// Suspend record
function suspendRecord(recordId) {
    if (confirm('Deseja realmente suspender este documento? Esta ação pode ser desfeita posteriormente.')) {
        console.log('Suspendendo registro:', recordId);
        showToast('Suspendendo documento...', 'info');
        
        // Simular suspensão
        setTimeout(() => {
            const card = document.querySelector(`[data-record-id="${recordId}"]`);
            if (card) {
                // Atualizar visual do card para indicar suspensão
                card.classList.add('record-suspended');
                
                // Atualizar status no meta
                const statusSpan = card.querySelector('.record-status');
                if (statusSpan) {
                    statusSpan.textContent = 'Suspenso';
                    statusSpan.className = 'record-status suspenso';
                }
            }
            
            showToast('Documento suspenso com sucesso!', 'success');
        }, 1500);
    }
}

// Validate signature
function validateSignature(recordId) {
    console.log('Validando assinatura do registro:', recordId);
    
    // Abrir modal de validação
    const modal = document.getElementById('signatureValidationModal');
    const icon = document.getElementById('validationIcon');
    const text = document.getElementById('validationText');
    const title = document.getElementById('validationModalTitle');
    const content = document.getElementById('validationContent');
    const footer = document.getElementById('validationFooter');
    
    // Configurar estado inicial
    modal.style.display = 'flex';
    title.textContent = 'Validando Assinatura';
    icon.textContent = 'sync';
    icon.className = 'material-icons validation-loading';
    text.textContent = 'Validando assinatura...';
    footer.style.display = 'none';
    
    // Simular processo de validação
    setTimeout(() => {
        // Mudar para ícone de sucesso
        icon.textContent = 'check_circle';
        icon.className = 'material-icons validation-success';
        title.textContent = 'Documento Validado';
        
        // Obter data/hora atual
        const now = new Date();
        const dateStr = now.toLocaleDateString('pt-BR');
        const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        
        // Criar conteúdo de sucesso
        content.innerHTML = `
            <p style="color: var(--color-success); font-weight: 600; margin-bottom: 20px;" class="fade-in">
                Documento assinado com sucesso!
            </p>
            <div class="signature-info fade-in">
                <div class="info-item">
                    <span class="info-label">Documento assinado por:</span>
                    <span class="info-value">Enf. Carlos Mendes</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Data e hora:</span>
                    <span class="info-value">${dateStr} às ${timeStr}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Estado da assinatura:</span>
                    <span class="info-value" style="color: var(--color-success); font-weight: 600;">Válido</span>
                </div>
            </div>
        `;
        
        // Mostrar botão fechar
        footer.style.display = 'flex';
        
    }, 2500);
}

// Inicializar modal de validação
function initializeValidationModal() {
    const modal = document.getElementById('signatureValidationModal');
    const closeBtn = document.getElementById('closeValidationModal');
    const closeValidationBtn = document.getElementById('closeValidation');
    
    // Event listeners para fechar modal
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    if (closeValidationBtn) {
        closeValidationBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    // Fechar ao clicar fora
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Digital Signing functionality
function signDigitally(recordId) {
    console.log('Iniciando assinatura digital do registro:', recordId);
    
    // Debug: verificar se a função está sendo chamada
    if (!recordId) {
        console.error('signDigitally chamada sem recordId');
        showToast('Erro: ID do registro não encontrado', 'error');
        return;
    }
    
    // Abrir modal de assinatura digital
    const modal = document.getElementById('digitalSigningModal');
    const icon = document.getElementById('signingIcon');
    const title = document.getElementById('signingModalTitle');
    const content = document.getElementById('signingContent');
    const footer = document.getElementById('signingFooter');
    
    console.log('Elementos encontrados:', {
        modal: !!modal,
        icon: !!icon,
        title: !!title,
        content: !!content,
        footer: !!footer
    });
    
    // Verificar se todos os elementos essenciais existem
    if (!modal || !icon || !title || !content || !footer) {
        console.error('Elementos do modal de assinatura não encontrados');
        showToast('Erro: Modal de assinatura não disponível', 'error');
        return;
    }

    // Configurar estado inicial
    modal.style.display = 'flex';
    title.textContent = 'Assinatura Digital';
    footer.style.display = 'none';
    
    // Etapa 1: Enviando para assinatura
    icon.textContent = 'sync';
    icon.className = 'material-icons';
    // Adicionar animação de rotação inline
    icon.style.cssText = 'font-size: inherit; animation: rotation 1s linear infinite;';
    
    // Adicionar keyframes se não existirem
    if (!document.querySelector('#spin-animation-styles')) {
        const style = document.createElement('style');
        style.id = 'spin-animation-styles';
        style.textContent = `
            @keyframes rotation {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
    content.innerHTML = '<p id="signingText">Enviando para assinatura...</p>';
    
    setTimeout(() => {
        // Etapa 2: Assinatura realizada
        if (content) {
            content.innerHTML = '<p id="signingText">Assinatura realizada...</p>';
        }
        
        setTimeout(() => {
            // Etapa 3: Validando documento
            if (content) {
                content.innerHTML = '<p id="signingText">Validando documento...</p>';
            }
            
            setTimeout(() => {
                // Etapa 4: Sucesso
                icon.textContent = 'check_circle';
                icon.className = 'material-icons';
                icon.style.cssText = 'font-size: inherit; color: #28CD59; animation: none;';
                title.textContent = 'Documento Assinado';
                
                // Obter data/hora atual
                const now = new Date();
                const dateStr = now.toLocaleDateString('pt-BR');
                const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                
                // Criar conteúdo de sucesso
                content.innerHTML = `
                    <p style="color: #28CD59; font-weight: 600; margin-bottom: 20px;">
                        Documento assinado com sucesso!
                    </p>
                    <div style="text-align: left; background: #f8faff; padding: 16px; border-radius: 8px; margin-top: 20px;">
                        <div style="margin-bottom: 8px;">
                            <span style="font-weight: 600;">Documento assinado por:</span>
                            <span style="margin-left: 8px;">Enf. Sistema</span>
                        </div>
                        <div style="margin-bottom: 8px;">
                            <span style="font-weight: 600;">Data e hora:</span>
                            <span style="margin-left: 8px;">${dateStr} às ${timeStr}</span>
                        </div>
                        <div>
                            <span style="font-weight: 600;">Estado da assinatura:</span>
                            <span style="margin-left: 8px; color: #28CD59; font-weight: 600;">Válido</span>
                        </div>
                    </div>
                `;
                
                // Mostrar botão fechar
                footer.style.display = 'flex';
                
                // Marcar que o documento foi assinado para converter o botão quando fechar
                modal.setAttribute('data-signed-record', recordId);
                
            }, 2000); // Validando documento
        }, 1500); // Assinatura realizada
    }, 2000); // Enviando para assinatura
}

// Função para converter botão de "Assinar Digitalmente" para "Validar Assinatura"
function convertSignButtonToValidate(recordId) {
    const card = document.querySelector(`[data-record-id="${recordId}"]`);
    if (card) {
        const signButton = card.querySelector('[data-action="sign"]');
        if (signButton) {
            // Alterar título, ícone e ação
            signButton.title = 'Validar Assinatura';
            signButton.setAttribute('data-action', 'validate');
            
            const icon = signButton.querySelector('.material-symbols-outlined');
            if (icon) {
                icon.textContent = 'fact_check';
            }
            
            console.log(`Botão convertido para validar assinatura: ${recordId}`);
        }
    }
}

// Inicializar modal de assinatura digital
function initializeDigitalSigningModal() {
    const modal = document.getElementById('digitalSigningModal');
    const closeBtn = document.getElementById('closeDigitalSigningModal');
    const closeSigningBtn = document.getElementById('closeSigning');
    
    // Função para fechar modal e converter botão se necessário
    const closeModal = () => {
        const signedRecordId = modal.getAttribute('data-signed-record');
        modal.style.display = 'none';
        
        // Se houve assinatura, converter o botão
        if (signedRecordId) {
            convertSignButtonToValidate(signedRecordId);
            modal.removeAttribute('data-signed-record');
        }
    };

    // Event listeners para fechar modal
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (closeSigningBtn) {
        closeSigningBtn.addEventListener('click', closeModal);
    }
    
    // Fechar ao clicar fora
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Inicializar modal de importação de metas
function initializeImportGoalsModal() {
    const importModal = document.getElementById('importGoalsModal');
    const closeBtn = document.getElementById('closeImportGoalsModal');
    const cancelBtn = document.getElementById('cancelImportGoals');
    const confirmBtn = document.getElementById('confirmImportGoals');
    const copyModal = document.getElementById('copyRecordModal');
    
    // Dados de metas dos diagnósticos de enfermagem (simulados)
    const diagnosticGoals = [
        {
            goal: 'Controle da dor',
            indicator: 'Relato de dor',
            targetGoal: '4',
            currentGoal: '2',
            observations: 'Meta baseada no diagnóstico: Dor aguda relacionada a processo inflamatório',
            status: 'em-andamento'
        },
        {
            goal: 'Mobilidade física',
            indicator: 'Deambulação',
            targetGoal: '3',
            currentGoal: '1',
            observations: 'Meta baseada no diagnóstico: Mobilidade física prejudicada',
            status: 'em-andamento'
        },
        {
            goal: 'Estado nutricional',
            indicator: 'Ingesta alimentar',
            targetGoal: '4',
            currentGoal: '2',
            observations: 'Meta baseada no diagnóstico: Nutrição desequilibrada',
            status: 'em-andamento'
        }
    ];
    
    // Event listener para fechar modal (cancelar)
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            importModal.style.display = 'none';
        });
    }
    
    // Event listener para "Não, abrir vazio"
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            console.log('Usuário optou por não importar metas - abrindo modal vazio');
            importModal.style.display = 'none';
            openEmptyCopyModal();
        });
    }
    
    // Event listener para "Sim, importar metas"
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            console.log('Usuário optou por importar metas dos diagnósticos');
            importModal.style.display = 'none';
            openCopyModalWithDiagnosticGoals(diagnosticGoals);
        });
    }
    
    // Fechar ao clicar fora
    window.addEventListener('click', (e) => {
        if (e.target === importModal) {
            importModal.style.display = 'none';
        }
    });
}

// Função para abrir modal vazio (sem metas pré-carregadas)
function openEmptyCopyModal() {
    const copyModal = document.getElementById('copyRecordModal');
    const copyGoalsBody = document.getElementById('copyGoalsBody');
    
    if (copyModal && copyGoalsBody) {
        // Limpar tabela completamente - não adicionar linha vazia
        copyGoalsBody.innerHTML = '';
        
        // Configurar data e hora atual
        setCurrentDateTime();
        
        // Abrir modal
        copyModal.style.display = 'flex';
        
        showToast('Modal aberto - use "Inserir Nova Meta" para adicionar metas', 'info');
    }
}

// Função para abrir modal com metas dos diagnósticos pré-carregadas
function openCopyModalWithDiagnosticGoals(goals) {
    const copyModal = document.getElementById('copyRecordModal');
    const copyGoalsBody = document.getElementById('copyGoalsBody');
    
    if (copyModal && copyGoalsBody) {
        // Limpar tabela
        copyGoalsBody.innerHTML = '';
        
        // Configurar data e hora atual
        setCurrentDateTime();
        
        // Adicionar cada meta dos diagnósticos
        goals.forEach((goal, index) => {
            const row = document.createElement('tr');
            row.setAttribute('data-copy-row', index);

            let initialStatus = 'Em Andamento';
            let statusClass = 'status-em-andamento';

            if (goal.currentGoal === goal.targetGoal) {
                initialStatus = 'Resolvido';
                statusClass = 'status-resolvido';
            } else if (goal.status === 'atrasado') {
                initialStatus = 'Em Atraso';
                statusClass = 'status-atrasado';
            } else if (goal.status === 'suspenso') {
                initialStatus = 'Suspenso';
                statusClass = 'status-suspenso';
            }

            row.innerHTML = `
                <td class="editable-cell">
                    <input type="text" class="editable-input required-field" value="${goal.indicator}" data-field="indicator">
                </td>
                <td class="editable-cell">
                    <select class="form-select required-field" data-field="meta">
                        <option value="">Selecione...</option>
                        <option value="1" ${goal.targetGoal === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                        <option value="2" ${goal.targetGoal === '2' ? 'selected' : ''}>2 (Leve)</option>
                        <option value="3" ${goal.targetGoal === '3' ? 'selected' : ''}>3 (Moderado)</option>
                        <option value="4" ${goal.targetGoal === '4' ? 'selected' : ''}>4 (Substancial)</option>
                        <option value="5" ${goal.targetGoal === '5' ? 'selected' : ''}>5 (Total)</option>
                    </select>
                </td>
                <td class="editable-cell">
                    <select class="form-select required-field" data-field="metaAtual">
                        <option value="">Selecione...</option>
                        <option value="1" ${goal.currentGoal === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                        <option value="2" ${goal.currentGoal === '2' ? 'selected' : ''}>2 (Leve)</option>
                        <option value="3" ${goal.currentGoal === '3' ? 'selected' : ''}>3 (Moderado)</option>
                        <option value="4" ${goal.currentGoal === '4' ? 'selected' : ''}>4 (Substancial)</option>
                        <option value="5" ${goal.currentGoal === '5' ? 'selected' : ''}>5 (Total)</option>
                    </select>
                </td>
                <td class="editable-cell">
                    <input type="text" class="form-input" value="${goal.observations || ''}" data-field="observations">
                </td>
                <td class="action-cell">
                    <button class="btn-suspend-goal" data-goal-index="${index}" data-status="${goal.status}" title="Suspender Meta" ${goal.status === 'suspenso' ? 'disabled' : ''}>
                        <span class="material-symbols-outlined">disabled_by_default</span>
                    </button>
                </td>
                <td class="${statusClass}" data-status="${initialStatus}">${initialStatus}</td>
            `;
            copyGoalsBody.appendChild(row);
        });
        
        // Abrir modal
        copyModal.style.display = 'flex';
        
        // Configurar verificação de status
        setTimeout(() => {
            setupGoalStatusCheck();
        }, 100);
        
        showToast(`${goals.length} meta(s) importada(s) dos diagnósticos`, 'success');
    }
}

// Inicializar modal de nova meta
function initializeNewGoalModal() {
    const newGoalModal = document.getElementById('newGoalModal');
    const closeBtn = document.getElementById('closeNewGoalModal');
    const cancelBtn = document.getElementById('cancelNewGoal');
    const insertBtn = document.getElementById('insertGoal');
    const insertNewGoalBtn = document.getElementById('insertNewGoal');
    const form = document.getElementById('newGoalForm');
    const resultSelect = document.getElementById('newGoalResult');
    const indicatorSelect = document.getElementById('newGoalIndicator');
    const targetSelect = document.getElementById('newGoalTarget');
    const currentStateSelect = document.getElementById('newGoalCurrentState');
    const statusIndicator = document.getElementById('newGoalStatusIndicator');
    
    // Mapeamento de resultados para indicadores
    const resultIndicators = {
        'Controle da dor': [
            'Relato de dor',
            'Expressões faciais de dor',
            'Posições corporais protetoras',
            'Inquietação',
            'Alterações no apetite'
        ],
        'Mobilidade física': [
            'Deambulação',
            'Movimento articular',
            'Movimento muscular',
            'Transferência',
            'Posicionamento do corpo'
        ],
        'Estado nutricional': [
            'Ingesta alimentar',
            'Ingesta de líquidos',
            'Energia',
            'Massa corporal',
            'Hidratação'
        ],
        'Autocuidado': [
            'Capacidade de higiene pessoal',
            'Capacidade de se vestir',
            'Capacidade de alimentação',
            'Capacidade de uso do banheiro',
            'Manutenção da higiene oral'
        ],
        'Controle da ansiedade': [
            'Relato de tensão',
            'Comportamento ansioso',
            'Inquietação',
            'Distúrbios do sono',
            'Concentração'
        ],
        'Hidratação': [
            'Ingesta hídrica',
            'Eliminação urinária',
            'Pressão sanguínea',
            'Hidratação da pele',
            'Membranas mucosas úmidas'
        ],
        'Controle da glicemia': [
            'Nível de glicose',
            'Hemoglobina glicosilada',
            'Frutosamina sérica',
            'Glicose na urina',
            'Cetonas na urina'
        ],
        'Autoconceito': [
            'Expressão de autoestima',
            'Aceitação das limitações',
            'Comunicação aberta',
            'Postura corporal',
            'Contato visual'
        ]
    };
    
    // Event listener para o botão "Inserir Nova Meta"
    if (insertNewGoalBtn) {
        insertNewGoalBtn.addEventListener('click', () => {
            console.log('Abrindo modal para inserir nova meta...');
            // Resetar formulário
            form.reset();
            indicatorSelect.disabled = true;
            indicatorSelect.innerHTML = '<option value="">Selecione primeiro um resultado...</option>';
            hideNewGoalStatusIndicator();
            
            // Abrir modal
            newGoalModal.style.display = 'flex';
        });
    }
    
    // Event listener para mudança no resultado
    if (resultSelect) {
        resultSelect.addEventListener('change', () => {
            const selectedResult = resultSelect.value;
            
            if (selectedResult && resultIndicators[selectedResult]) {
                // Habilitar select de indicador
                indicatorSelect.disabled = false;
                indicatorSelect.innerHTML = '<option value="">Selecione um indicador...</option>';
                
                // Adicionar opções de indicadores
                resultIndicators[selectedResult].forEach(indicator => {
                    const option = document.createElement('option');
                    option.value = indicator;
                    option.textContent = indicator;
                    indicatorSelect.appendChild(option);
                });
            } else {
                // Desabilitar select de indicador
                indicatorSelect.disabled = true;
                indicatorSelect.innerHTML = '<option value="">Selecione primeiro um resultado...</option>';
            }
        });
    }
    
    // Verificação de meta atingida
    function checkNewGoalCompletion() {
        const currentState = currentStateSelect ? currentStateSelect.value : '';
        const target = targetSelect ? targetSelect.value : '';
        
        if (currentState && target && currentState === target) {
            showNewGoalStatusIndicator();
        } else {
            hideNewGoalStatusIndicator();
        }
    }
    
    if (currentStateSelect) {
        currentStateSelect.addEventListener('change', checkNewGoalCompletion);
    }
    
    if (targetSelect) {
        targetSelect.addEventListener('change', checkNewGoalCompletion);
    }
    
    // Event listeners para fechar modal
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            newGoalModal.style.display = 'none';
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            newGoalModal.style.display = 'none';
        });
    }
    
    // Event listener para inserir meta
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const result = document.getElementById('newGoalResult').value;
            const indicator = document.getElementById('newGoalIndicator').value;
            const target = document.getElementById('newGoalTarget').value;
            const currentState = document.getElementById('newGoalCurrentState').value;
            const evolution = document.getElementById('newGoalEvolution').value;
            
            if (result && indicator && target && currentState) {
                insertNewGoalRow({
                    result,
                    indicator,
                    target,
                    currentState,
                    evolution: evolution || ''
                });
                
                newGoalModal.style.display = 'none';
                showToast('Nova meta inserida com sucesso!', 'success');
            } else {
                showToast('Preencha todos os campos obrigatórios!', 'error');
            }
        });
    }
    
    function showNewGoalStatusIndicator() {
        if (statusIndicator) {
            statusIndicator.style.display = 'block';
        }
    }
    
    function hideNewGoalStatusIndicator() {
        if (statusIndicator) {
            statusIndicator.style.display = 'none';
        }
    }
    
    // Fechar ao clicar fora
    window.addEventListener('click', (e) => {
        if (e.target === newGoalModal) {
            newGoalModal.style.display = 'none';
        }
    });
}

// Função para inserir nova linha no modal de cópia
function insertNewGoalRow(goalData) {
    const copyGoalsBody = document.getElementById('copyGoalsBody');
    if (!copyGoalsBody) return;
    
    // Calcular novo índice
    const existingRows = copyGoalsBody.querySelectorAll('tr').length;
    const newIndex = existingRows;
    
    // Determinar status inicial
    let initialStatus = 'Em Andamento';
    let statusClass = 'status-em-andamento';
    
    if (goalData.currentState === goalData.target) {
        initialStatus = 'Resolvido';
        statusClass = 'status-resolvido';
    }
    
    // Criar nova linha
    const newRow = document.createElement('tr');
    newRow.setAttribute('data-copy-row', newIndex);
    
    newRow.innerHTML = `
        <td class="editable-cell">
            <input type="text" class="editable-input required-field" value="${goalData.indicator}" data-field="indicator">
        </td>
        <td class="editable-cell">
            <select class="form-select required-field" data-field="meta">
                <option value="">Selecione...</option>
                <option value="1" ${goalData.target === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                <option value="2" ${goalData.target === '2' ? 'selected' : ''}>2 (Leve)</option>
                <option value="3" ${goalData.target === '3' ? 'selected' : ''}>3 (Moderado)</option>
                <option value="4" ${goalData.target === '4' ? 'selected' : ''}>4 (Substancial)</option>
                <option value="5" ${goalData.target === '5' ? 'selected' : ''}>5 (Total)</option>
            </select>
        </td>
        <td class="editable-cell">
            <select class="form-select required-field" data-field="metaAtual">
                <option value="">Selecione...</option>
                <option value="1" ${goalData.currentState === '1' ? 'selected' : ''}>1 (Nenhum)</option>
                <option value="2" ${goalData.currentState === '2' ? 'selected' : ''}>2 (Leve)</option>
                <option value="3" ${goalData.currentState === '3' ? 'selected' : ''}>3 (Moderado)</option>
                <option value="4" ${goalData.currentState === '4' ? 'selected' : ''}>4 (Substancial)</option>
                <option value="5" ${goalData.currentState === '5' ? 'selected' : ''}>5 (Total)</option>
            </select>
        </td>
        <td class="editable-cell">
            <input type="text" class="form-input" value="${goalData.evolution}" data-field="observations">
        </td>
        <td class="action-cell">
            <button class="btn-suspend-goal" data-goal-index="${newIndex}" title="Suspender Meta">
                <span class="material-symbols-outlined">disabled_by_default</span>
            </button>
        </td>
        <td class="${statusClass}" data-status="${initialStatus}">${initialStatus}</td>
    `;
    
    // Adicionar linha à tabela
    copyGoalsBody.appendChild(newRow);
    
    // Reconfigurar verificação de status para todas as linhas
    setTimeout(() => {
        setupGoalStatusCheck();
    }, 100);
}

// Tornar funções acessíveis globalmente
window.signDigitally = signDigitally;
window.validateSignature = validateSignature;
window.suspendRecord = suspendRecord;
window.printRecord = printRecord;

// Inicialização completa da aplicação
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, inicializando aplicação...');
    
    // Pequeno delay para garantir que todos os elementos estejam renderizados
    setTimeout(() => {
        // Atualizar valores do dashboard
        updateDashboardValues();
        
        // Inicializar componentes
        initializeTabs();
        initializeExpandableCards();
        initializeModals();
        initializeCopyRecord();
        initializePrintFunctionality();
        initializeValidationModal();
        initializeDigitalSigningModal();
        initializeImportGoalsModal();
        initializeNewGoalModal();

        // Inicializar gráficos da aba dashboard (aba padrão ativa)
        setTimeout(() => {
            initializeCharts();
            chartsInitialized = true;
        }, 200);

        console.log('Aplicação inicializada com sucesso');
        showToast('Sistema carregado com sucesso!', 'success');
    }, 100);
});