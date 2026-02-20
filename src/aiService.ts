interface AIResponse {
    success: boolean;
    response?: string;
    error?: string;
  }

export async function analyzeTextPrompt(
  prompt: string,
  provider: 'openai' | 'anthropic',
  apiKey: string
): Promise<AIResponse> {
  try {
    if (provider === 'openai') {
      return await callOpenAIText(prompt, apiKey);
    }

    return await callAnthropicText(prompt, apiKey);
  } catch (error) {
    console.error('AI Text Service Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}
  
  export async function analyzeScreenshot(
    screenshotDataUrl: string,
    prompt: string,
    provider: 'openai' | 'anthropic',
    apiKey: string
  ): Promise<AIResponse> {
    try {
      if (provider === 'openai') {
        return await callOpenAI(screenshotDataUrl, prompt, apiKey);
      } else {
        return await callAnthropic(screenshotDataUrl, prompt, apiKey);
      }
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
  
  async function callOpenAI(
    screenshotDataUrl: string,
    prompt: string,
    apiKey: string
  ): Promise<AIResponse> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: screenshotDataUrl
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ],
        max_tokens: 1000
      })
    });
  
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API request failed');
    }
  
    const data = await response.json();
    return {
      success: true,
      response: data.choices[0].message.content
    };
  }

  async function callOpenAIText(
    prompt: string,
    apiKey: string
  ): Promise<AIResponse> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1200
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenAI API request failed');
    }

    const data = await response.json();
    return {
      success: true,
      response: data.choices[0].message.content
    };
  }
  
  async function callAnthropic(
    screenshotDataUrl: string,
    prompt: string,
    apiKey: string
  ): Promise<AIResponse> {
    // Extract base64 data and media type
    const matches = screenshotDataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid screenshot data URL');
    }
  
    const mediaType = matches[1];
    const base64Data = matches[2];
  
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'  // ⚠️ SECURITY WARNING: Exposes API key in browser
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Data
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ]
      })
    });
  
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API request failed');
    }
  
    const data = await response.json();
    return {
      success: true,
      response: data.content[0].text
    };
  }

  async function callAnthropicText(
    prompt: string,
    apiKey: string
  ): Promise<AIResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1200,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Anthropic API request failed');
    }

    const data = await response.json();
    return {
      success: true,
      response: data.content[0].text
    };
  }
