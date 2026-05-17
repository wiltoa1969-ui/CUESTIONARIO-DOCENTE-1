let currentIdx = 0;
let score = 0;
let userLog = [];
let questions = [];

// Algoritmo de barajamiento Fisher-Yates
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Cargar dinámicamente la base de preguntas seleccionada en el menú
const teoria = localStorage.getItem('teoriaSeleccionada') || 'dewey';
document.getElementById('data-script').src = `${teoria}_data.js`;

// Se ejecuta una vez que los datos específicos de la teoría se han cargado
window.onload = function() {
    if (typeof rawQuestions === 'undefined') {
        alert('Error al cargar la base de datos de preguntas.');
        window.location.href = 'index.html';
        return;
    }
    
    // Cambiar títulos según la teoría
    const nombres = { dewey: "John Dewey (Escuela Activa)", conductismo: "Conductismo", cognitivismo: "Cognitivismo" };
    document.getElementById('eval-title').textContent = `Evaluación: ${nombres[teoria]}`;

    // Barajar preguntas y opciones
    questions = rawQuestions.map(q => {
        const shuffOptions = shuffle([...q.options]);
        return {
            ...q,
            options: shuffOptions,
            correctIndex: shuffOptions.indexOf(q.correctText)
        };
    });

    renderQuestion();
};

function renderQuestion() {
    const q = questions[currentIdx];
    document.getElementById('category-tag').textContent = q.category.toUpperCase();
    document.getElementById('question-text').textContent = `${currentIdx + 1}. ${q.text}`;
    
    const form = document.getElementById('options-form');
    form.innerHTML = '';
    
    const feedback = document.getElementById('feedback');
    feedback.style.display = 'none';
    
    const nextBtn = document.getElementById('next-btn');
    nextBtn.disabled = true;
    nextBtn.textContent = "Confirmar Respuesta";

    q.options.forEach((opt, i) => {
        const div = document.createElement('div');
        div.innerHTML = `
            <input type="radio" name="answer" id="o${i}" value="${i}" style="display:none">
            <label for="o${i}" class="option-label">${opt}</label>
        `;
        form.appendChild(div);
    });
}

document.getElementById('options-form').addEventListener('change', () => {
    // Si ya se respondió esta pregunta, evitar que se cambie el flujo de control técnico
    if (document.getElementById('next-btn').textContent === "Siguiente Pregunta" || document.getElementById('next-btn').textContent === "Finalizar Evaluación") return;
    document.getElementById('next-btn').disabled = false;
});

document.getElementById('next-btn').addEventListener('click', function() {
    const nextBtn = this;
    const q = questions[currentIdx];
    
    if (nextBtn.textContent === "Confirmar Respuesta") {
        const selectedInput = document.querySelector('input[name="answer"]:checked');
        const selected = parseInt(selectedInput.value);
        const isCorrect = selected === q.correctIndex;
        
        if (isCorrect) score++;
        
        userLog.push({
            q: q.text,
            category: q.category,
            userAns: q.options[selected],
            correctAns: q.correctText,
            isCorrect: isCorrect,
            rationale: q.rationale
        });

        const feedback = document.getElementById('feedback');
        feedback.style.display = 'block';
        feedback.style.background = isCorrect ? '#dcfce7' : '#fee2e2';
        feedback.style.color = isCorrect ? '#166534' : '#991b1b';
        feedback.innerHTML = `<strong>${isCorrect ? '✓ Respuesta Correcta' : '✗ Revisión Técnica'}:</strong> ${q.rationale}`;
        
        // Bloquear opciones
        document.querySelectorAll('input[name="answer"]').forEach(i => i.disabled = true);
        
        if (currentIdx === questions.length - 1) {
            nextBtn.textContent = "Finalizar Evaluación";
        } else {
            nextBtn.textContent = "Siguiente Pregunta";
        }
    } else {
        currentIdx++;
        document.getElementById('progress-bar').style.width = `${(currentIdx / questions.length) * 100}%`;
        
        if (currentIdx < questions.length) {
            renderQuestion();
        } else {
            showFinalResults();
        }
    }
});

function showFinalResults() {
    document.getElementById('quiz-box').classList.add('hidden');
    document.getElementById('results-box').classList.remove('hidden');
    
    document.getElementById('score-display').textContent = `${score} / ${questions.length}`;
    
    let profile = "";
    if (score >= 35) profile = "Nivel Experto: Dominio absoluto del modelo. Capacidad alta para dirigir coordinaciones académicas y diseñar currículos complejos.";
    else if (score >= 25) profile = "Nivel Avanzado: Comprensión sólida del modelo, con áreas menores de oportunidad en la ejecución contextualizada de casos prácticos.";
    else profile = "Nivel de Reestructuración: Requiere revisión de los marcos metodológicos y operativos de esta teoría para evitar inconsistencias en el aula.";
    
    document.getElementById('pedagogical-profile').textContent = profile;

    // Generar reporte detallado de impresión
    document.getElementById('print-meta').innerHTML = `
        <strong>Teoría Evaluada:</strong> ${localStorage.getItem('teoriaSeleccionada').toUpperCase()}<br>
        <strong>Puntaje Final:</strong> ${score} de 40 aciertos (${((score/40)*100).toFixed(1)}%)<br>
        <strong>Diagnóstico Técnico:</strong> ${profile}
    `;

    document.getElementById('report-details').innerHTML = userLog.map((log, i) => `
        <div class="report-item" style="margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px dashed #cbd5e1;">
            <p><strong>Reactivo ${i + 1} [${log.category.toUpperCase()}]:</strong> ${log.q}</p>
            <p style="color: ${log.isCorrect ? 'green' : 'red'}; margin: 0.25rem 0;">
                <strong>Respuesta del Docente:</strong> ${log.userAns} ${log.isCorrect ? '(Acierto)' : '(Incorrecto)'}
            </p>
            ${!log.isCorrect ? `<p style="color: green; margin: 0.25rem 0;"><strong>Respuesta Correcta Normativa:</strong> ${log.correctAns}</p>` : ''}
            <p style="font-size: 0.9rem; color: #475569; margin-top: 0.5rem;"><em>Sustento:</em> ${log.rationale}</p>
        </div>
    `).join('');
}