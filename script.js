import { GoogleGenAI } from '@google/genai';

// Initialize Gemini AI
const API_KEY = localStorage.getItem('GEMINI_API_KEY') || prompt('Enter your Gemini API key');
const genAI = new GoogleGenAI(API_KEY);

// Global variables
let cards = [];
let currentCardIndex = 0;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

function setupEventListeners() {
    // PDF upload
    document.getElementById('uploadBtn').addEventListener('click', () => {
        document.getElementById('pdfInput').click();
    });
    
    document.getElementById('pdfInput').addEventListener('change', handleFileSelect);
    document.getElementById('processBtn').addEventListener('click', processPDF);
    
    // Study controls
    document.getElementById('flipBtn').addEventListener('click', flipCard);
    document.getElementById('startStudyBtn').addEventListener('click', startStudy);
    
    // Difficulty buttons (simplified to just next card)
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', nextCard);
    });
    
    // Action buttons
    document.getElementById('exportAnkiBtn').addEventListener('click', exportCards);
    document.getElementById('resetSessionBtn').addEventListener('click', resetSession);
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file || file.type !== 'application/pdf') {
        alert('Please select a PDF file.');
        return;
    }
    
    const fileName = document.getElementById('fileName');
    const fileInfo = document.getElementById('fileInfo');
    
    fileName.textContent = `Selected: ${file.name}`;
    fileInfo.style.display = 'block';
}

async function processPDF() {
    const file = document.getElementById('pdfInput').files[0];
    if (!file) {
        alert('Please select a PDF file first.');
        return;
    }
    
    // Show loading
    document.getElementById('uploadSection').style.display = 'none';
    document.getElementById('loadingSection').style.display = 'block';
    
    try {
        // Convert PDF to base64
        const base64PDF = await fileToBase64(file);
        
        // Generate cards with Gemini
        const generatedCards = await generateCards(base64PDF);
        
        cards = generatedCards;
        currentCardIndex = 0;
        
        // Show study section
        document.getElementById('loadingSection').style.display = 'none';
        document.getElementById('studySection').style.display = 'block';
        
        updateStats();
        
    } catch (error) {
        console.error('Error processing PDF:', error);
        alert('Error processing PDF: ' + error.message);
        
        // Show upload section again
        document.getElementById('loadingSection').style.display = 'none';
        document.getElementById('uploadSection').style.display = 'block';
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function generateCards(base64PDF) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `
    Analyze this PDF and create 10-15 flashcards for studying.
    Return ONLY a JSON array with this format:
    [{"question": "What is...", "answer": "It is..."}]
    `;
    
    const result = await model.generateContent([
        {
            inlineData: {
                data: base64PDF,
                mimeType: "application/pdf"
            }
        },
        { text: prompt }
    ]);
    
    const response = await result.response;
    let text = response.text().replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    // Extract JSON if wrapped in other text
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
        text = jsonMatch[0];
    }
    
    const cards = JSON.parse(text);
    
    if (!Array.isArray(cards) || cards.length === 0) {
        throw new Error('No valid cards generated');
    }
    
    return cards.filter(card => card.question && card.answer);
}

function startStudy() {
    if (cards.length === 0) {
        alert('No cards available');
        return;
    }
    
    currentCardIndex = 0;
    document.getElementById('startStudyBtn').style.display = 'none';
    showCard();
}

function showCard() {
    if (currentCardIndex >= cards.length) {
        // Study complete
        document.getElementById('questionText').textContent = 'Study session complete!';
        document.getElementById('flipBtn').disabled = true;
        document.getElementById('difficultyControls').style.display = 'none';
        document.getElementById('startStudyBtn').style.display = 'inline-flex';
        return;
    }
    
    const card = cards[currentCardIndex];
    document.getElementById('questionText').textContent = card.question;
    document.getElementById('answerText').textContent = card.answer;
    
    // Show question side
    document.getElementById('cardFront').style.display = 'flex';
    document.getElementById('cardBack').style.display = 'none';
    document.getElementById('flipBtn').disabled = false;
    document.getElementById('flipBtn').innerHTML = '<i class="fas fa-sync-alt"></i> Show Answer';
    document.getElementById('difficultyControls').style.display = 'none';
    
    updateStats();
}

function flipCard() {
    const cardFront = document.getElementById('cardFront');
    const cardBack = document.getElementById('cardBack');
    const flipBtn = document.getElementById('flipBtn');
    
    if (cardFront.style.display !== 'none') {
        // Show answer
        cardFront.style.display = 'none';
        cardBack.style.display = 'flex';
        flipBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Show Question';
        document.getElementById('difficultyControls').style.display = 'block';
    } else {
        // Show question
        cardFront.style.display = 'flex';
        cardBack.style.display = 'none';
        flipBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Show Answer';
        document.getElementById('difficultyControls').style.display = 'none';
    }
}

function nextCard() {
    currentCardIndex++;
    showCard();
}

function updateStats() {
    document.getElementById('totalCards').textContent = cards.length;
    document.getElementById('dueCards').textContent = cards.length - currentCardIndex;
    document.getElementById('streak').textContent = currentCardIndex;
}

function exportCards() {
    if (cards.length === 0) {
        alert('No cards to export');
        return;
    }
    
    const dataStr = JSON.stringify(cards, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `anki-cards-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function resetSession() {
    if (confirm('Start over? This will clear your current session.')) {
        cards = [];
        currentCardIndex = 0;
        
        document.getElementById('studySection').style.display = 'none';
        document.getElementById('uploadSection').style.display = 'block';
        document.getElementById('fileInfo').style.display = 'none';
        document.getElementById('pdfInput').value = '';
    }
} 