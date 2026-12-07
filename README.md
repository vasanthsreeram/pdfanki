# PDF to Anki - AI-Powered Study Cards

Convert PDF documents into intelligent Anki flashcards using Google's Gemini 2.5 Pro AI, with built-in spaced repetition using the SM2 algorithm.

## Features

- **AI-Powered Card Generation**: Uses Google Gemini 2.5 Pro to analyze PDF content and create high-quality study cards
- **SM2 Spaced Repetition**: Implements the proven SM2 algorithm for optimal learning retention  
- **Modern UI**: Clean, responsive interface with beautiful animations
- **Progress Tracking**: Tracks your study streak and due cards
- **Data Persistence**: All your cards and progress are saved locally
- **Export Functionality**: Export your cards to JSON format
- **Drag & Drop Support**: Easy PDF upload with drag and drop

## Quick Start

1. **Start the server**: 
   ```bash
   ./start.sh
   ```
   Or manually:
   ```bash
   python3 server.py
   ```

2. **Open your browser**: Navigate to `http://localhost:8000`

3. **Upload a PDF**: Drag and drop or click to select a PDF file

4. **Generate Cards**: Click "Generate Anki Cards" and wait for AI processing

5. **Study**: Use the study interface with 4 difficulty levels

## Troubleshooting

### File Upload Issues
If you can't upload files, try these steps:

1. **Check browser console**: Press F12 and look for error messages
2. **Test file upload**: Open `http://localhost:8000/test.html` for a simplified test
3. **Verify file type**: Only PDF files are supported
4. **Check file size**: Very large PDFs (>50MB) may cause issues

### Common Issues
- **"No file selected" error**: Make sure you've selected a PDF file before clicking "Generate Anki Cards"
- **Blank page**: Check browser console for JavaScript errors
- **AI processing fails**: Verify your Gemini API key is valid and you have quota remaining

## Study Difficulty Levels

- **Again** (Red): Wrong answer - card will appear again soon
- **Hard** (Orange): Correct but difficult - shorter interval  
- **Good** (Green): Correct with effort - normal interval
- **Easy** (Blue): Too easy - longer interval

## Files

- `index.html` - Main application interface
- `styles.css` - Modern CSS styling  
- `script.js` - Core functionality with AI integration
- `server.py` - Local HTTP server
- `start.sh` - Quick start script
- `.env` - Contains your Gemini API key

## Browser Requirements

- Modern browser with ES6 module support
- JavaScript enabled
- Local storage enabled

Enjoy learning with AI-powered spaced repetition! 🧠

## API key

The app asks for a Gemini API key in the browser. To avoid the prompt, run `localStorage.setItem("GEMINI_API_KEY", "your_key")` in the console. Never commit a key.
