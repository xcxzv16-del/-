import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from '@google/genai';

const App = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a description for the image.');
      return;
    }

    setLoading(true);
    setError('');
    setImageUrl('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const fullPrompt = `${prompt}, anime style, high quality, vibrant colors, digital art`;
      
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        const generatedImageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        setImageUrl(generatedImageUrl);
      } else {
        throw new Error('Image generation failed. No image was returned.');
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate image. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>AI Anime Image Generator</h1>
        <p>Describe the character or scene you want to create, and let our AI bring your vision to life in a stunning anime style.</p>
      </header>
      <main>
        <div className="prompt-section">
          <textarea
            className="prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., a samurai warrior with a glowing katana under a cherry blossom tree..."
            aria-label="Image description prompt"
            disabled={loading}
          />
          <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </div>
        <div 
          className={`image-container ${loading ? 'loading' : ''} ${error ? 'error' : ''}`} 
          aria-live="polite"
        >
          {loading && <div className="loader" aria-label="Loading..."></div>}
          {error && !loading && <p className="error-message">{error}</p>}
          {!loading && !error && imageUrl && (
            <img src={imageUrl} alt="Generated anime-style image" />
          )}
          {!loading && !error && !imageUrl && (
            <p className="placeholder-text">Your image will appear here</p>
          )}
        </div>
      </main>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
