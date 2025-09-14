import os
import openai
import google.generativeai as genai
from typing import List, Dict, Any, Optional
import json
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure API keys
openai.api_key = os.getenv("OPENAI_API_KEY")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
SERPAPI_KEY = os.getenv("SERPAPI_KEY")

async def generate_response(
    model: str,
    prompt: str,
    context: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: int = 1000,
    use_web_search: bool = False
) -> Dict[str, Any]:
    """Generate a response from an LLM."""
    # Prepare the full prompt with context if provided
    full_prompt = prompt
    sources = []
    
    if context:
        full_prompt = f"Context information:\n{context}\n\nQuestion: {prompt}\n\nAnswer:"
    
    # Use web search if requested
    if use_web_search and SERPAPI_KEY:
        search_results = await search_web(prompt)
        if search_results:
            web_context = "\n\n".join([f"Source: {result['title']}\nContent: {result['snippet']}" for result in search_results])
            full_prompt = f"Web search results:\n{web_context}\n\nQuestion: {prompt}\n\nAnswer:"
            sources = search_results
    
    # Generate response based on the model provider
    if model.startswith("gpt"):
        return await generate_openai_response(model, full_prompt, temperature, max_tokens, sources)
    elif model.startswith("gemini"):
        return await generate_gemini_response(model, full_prompt, temperature, max_tokens, sources)
    else:
        raise ValueError(f"Unsupported model: {model}")

async def generate_openai_response(
    model: str,
    prompt: str,
    temperature: float,
    max_tokens: int,
    sources: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """Generate a response using OpenAI's API."""
    try:
        response = await openai.ChatCompletion.acreate(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            temperature=temperature,
            max_tokens=max_tokens
        )
        
        return {
            "response": response.choices[0].message.content,
            "model": model,
            "tokens_used": response.usage.total_tokens,
            "sources": sources
        }
    except Exception as e:
        raise Exception(f"Error generating OpenAI response: {str(e)}")

async def generate_gemini_response(
    model: str,
    prompt: str,
    temperature: float,
    max_tokens: int,
    sources: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """Generate a response using Google's Gemini API."""
    try:
        gemini_model = genai.GenerativeModel(model)
        response = gemini_model.generate_content(
            prompt,
            generation_config={
                "temperature": temperature,
                "max_output_tokens": max_tokens
            }
        )
        
        return {
            "response": response.text,
            "model": model,
            "tokens_used": None,  # Gemini doesn't provide token count
            "sources": sources
        }
    except Exception as e:
        raise Exception(f"Error generating Gemini response: {str(e)}")

async def search_web(query: str) -> List[Dict[str, Any]]:
    """Search the web using SerpAPI."""
    try:
        params = {
            "engine": "google",
            "q": query,
            "api_key": SERPAPI_KEY
        }
        response = requests.get("https://serpapi.com/search", params=params)
        results = response.json()
        
        # Extract organic results
        if "organic_results" in results:
            return [{
                "title": result.get("title", ""),
                "link": result.get("link", ""),
                "snippet": result.get("snippet", "")
            } for result in results["organic_results"][:5]]  # Limit to top 5 results
        
        return []
    except Exception as e:
        print(f"Error searching web: {e}")
        return []

async def get_available_models() -> List[Dict[str, str]]:
    """Get list of available LLM models."""
    return [
        {
            "id": "gpt-3.5-turbo",
            "name": "GPT-3.5 Turbo",
            "provider": "OpenAI",
            "description": "OpenAI's GPT-3.5 Turbo model"
        },
        {
            "id": "gpt-4",
            "name": "GPT-4",
            "provider": "OpenAI",
            "description": "OpenAI's GPT-4 model"
        },
        {
            "id": "gemini-pro",
            "name": "Gemini Pro",
            "provider": "Google",
            "description": "Google's Gemini Pro model"
        }
    ]