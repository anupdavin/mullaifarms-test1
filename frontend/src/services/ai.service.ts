import axios from 'axios';

export interface AIGenerateRequest {
  breed: string;
  age?: number;
  imageUrl?: string;
}

export interface AIGenerateResponse {
  name: string;
  description: string;
}

class AIService {
  private getBaseUrl(): string {
    if (window.location.hostname === 'mullaifarms.com' || window.location.hostname.includes('mullaifarms.com')) {
      return 'https://api.mullaifarms.com';
    }
    return 'http://localhost:8080';
  }

  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  async generateNameAndDescription(request: AIGenerateRequest): Promise<AIGenerateResponse> {
    try {
      const response = await axios.post(
        `${this.getBaseUrl()}/api/ai/generate-puppy-details`,
        request,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('AI generation failed, using fallback:', error);
      }
      
      // Fallback to client-side generation
      return this.generateFallback(request);
    }
  }

  private generateFallback(request: AIGenerateRequest): AIGenerateResponse {
    const { breed, age } = request;
    
    // Generate creative name based on breed
    const namePrefix = ['Lucky', 'Buddy', 'Max', 'Bella', 'Charlie', 'Luna', 'Cooper', 'Daisy', 'Rocky', 'Sadie', 'Duke', 'Molly', 'Bear', 'Ruby', 'Zeus', 'Penny'];
    const nameSuffix = breed.split(' ')[0]; // Take first word of breed
    const randomName = namePrefix[Math.floor(Math.random() * namePrefix.length)];
    const name = Math.random() > 0.5 ? randomName : `${randomName} the ${nameSuffix}`;

    // Generate description
    const ageText = age ? `${age} month${age > 1 ? 's' : ''} old` : 'young';
    const traits = [
      'playful and energetic',
      'friendly and affectionate',
      'intelligent and easy to train',
      'loyal and protective',
      'gentle and calm',
      'adventurous and curious',
      'social and loves people',
      'active and loves to play'
    ];
    const selectedTrait = traits[Math.floor(Math.random() * traits.length)];

    const healthStatus = [
      'up-to-date on vaccinations',
      'vet-checked and healthy',
      'health-screened',
      'fully vaccinated'
    ];
    const selectedHealth = healthStatus[Math.floor(Math.random() * healthStatus.length)];

    const description = `Meet ${name}, a beautiful ${ageText} ${breed} puppy! This adorable companion is ${selectedTrait}, making them perfect for families or individuals looking for a loving pet. ${name} has been well-cared for, is ${selectedHealth}, and is ready to bring joy to their new forever home. With their charming personality and loving nature, ${name} will quickly become your best friend!`;

    return { name, description };
  }
}

export const aiService = new AIService();

