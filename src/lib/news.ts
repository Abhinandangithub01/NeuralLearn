'use client';

import { getApiKey } from '@/lib/storage';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  source: {
    id: string;
    name: string;
  };
  category: string;
}

export interface NewsResponse {
  articles: NewsArticle[];
  totalResults: number;
}

class NewsService {
  private readonly baseUrl = 'https://newsapi.org/v2';
  private readonly apiKey: string;

  constructor() {
    // Use stored API key first, then fallback to environment variable
    const storedKey = getApiKey('newsapi');
    this.apiKey = storedKey || process.env.NEXT_PUBLIC_NEWS_API_KEY || '';
    console.log('News API Key status:', this.apiKey ? 'Present' : 'Missing');
    console.log('News API Key length:', this.apiKey.length);
  }

  private isWithinSevenDays(publishedAt: string): boolean {
    const articleDate = new Date(publishedAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return articleDate >= sevenDaysAgo;
  }

  private async fetchFromNewsAPI(category: string, country: string, pageSize: number = 10): Promise<NewsResponse> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fromDate = sevenDaysAgo.toISOString().split('T')[0];

    const params = new URLSearchParams({
      category: category.toLowerCase(),
      country: country,
      from: fromDate,
      pageSize: Math.min(pageSize, 20).toString(), // Increase back to 20 for more content
      sortBy: 'publishedAt',
      apiKey: this.apiKey
    });

    console.log(`Making News API request: ${category}, ${country}, pageSize: ${Math.min(pageSize, 20)}`);

    const response = await fetch(`${this.baseUrl}/top-headlines?${params}`);
    
    if (!response.ok) {
      if (response.status === 426) {
        throw new Error('News API rate limit exceeded. Please try again later or upgrade your API plan.');
      } else if (response.status === 401) {
        throw new Error('Invalid News API key. Please check your API key configuration.');
      } else if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment before trying again.');
      }
      throw new Error(`NewsAPI error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.status === 'error') {
      throw new Error(`NewsAPI error: ${data.message}`);
    }
    
    return {
      articles: data.articles
        .filter((article: any) => 
          article.title && 
          article.title !== '[Removed]' && 
          article.description && 
          article.description !== '[Removed]' &&
          this.isWithinSevenDays(article.publishedAt)
        )
        .map((article: any, index: number) => ({
          id: `newsapi_${category}_${index}_${Date.now()}`,
          title: article.title,
          description: article.description || '',
          url: article.url,
          urlToImage: article.urlToImage || '',
          publishedAt: article.publishedAt,
          source: article.source,
          category: category
        })),
      totalResults: data.totalResults
    };
  }

  async getNewsByCategory(category: string, country: string, pageSize: number = 10): Promise<NewsResponse> {
    // Check if API key is available
    if (!this.apiKey || this.apiKey.length < 10) {
      throw new Error('News API key not configured or invalid');
    }

    try {
      // Map our categories to NewsAPI categories
      const categoryMap: { [key: string]: string } = {
        'technology': 'technology',
        'business': 'business',
        'science': 'science',
        'health': 'health',
        'entertainment': 'entertainment',
        'sports': 'sports'
      };

      // Map our country names to NewsAPI country codes
      const countryMap: { [key: string]: string } = {
        'in': 'in',
        'us': 'us',
        'gb': 'gb',
        'ca': 'ca',
        'au': 'au',
        'de': 'de',
        'fr': 'fr',
        'jp': 'jp',
        'kr': 'kr',
        'br': 'br',
        'mx': 'mx'
      };

      const mappedCategory = categoryMap[category.toLowerCase()] || 'technology';
      const mappedCountry = countryMap[country.toLowerCase()] || 'us';
      return await this.fetchFromNewsAPI(mappedCategory, mappedCountry, pageSize);
    } catch (error) {
      console.error(`Error fetching ${category} news:`, error);
      throw new Error(`Failed to fetch ${category} news: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getNewsByCountry(country: string, pageSize: number = 10): Promise<NewsResponse> {
    // Check if API key is available
    if (!this.apiKey || this.apiKey.length < 10) {
      throw new Error('News API key not configured or invalid');
    }

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const fromDate = sevenDaysAgo.toISOString().split('T')[0];

      // Map our country names to NewsAPI country codes
      const countryMap: { [key: string]: string } = {
        'in': 'in',
        'us': 'us',
        'gb': 'gb',
        'ca': 'ca',
        'au': 'au',
        'de': 'de',
        'fr': 'fr',
        'jp': 'jp',
        'kr': 'kr',
        'br': 'br',
        'mx': 'mx'
      };

      const countryCode = countryMap[country.toLowerCase()] || 'us';

      const params = new URLSearchParams({
        country: countryCode,
        from: fromDate,
        pageSize: Math.min(pageSize, 20).toString(), // Increase back to 20 for more content
        sortBy: 'publishedAt',
        apiKey: this.apiKey
      });

      console.log(`Making News API request: ${country}, pageSize: ${Math.min(pageSize, 20)}`);

      const response = await fetch(`${this.baseUrl}/top-headlines?${params}`);
      
      if (!response.ok) {
        if (response.status === 426) {
          throw new Error('News API rate limit exceeded. Please try again later or upgrade your API plan.');
        } else if (response.status === 401) {
          throw new Error('Invalid News API key. Please check your API key configuration.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment before trying again.');
        }
        throw new Error(`NewsAPI error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.status === 'error') {
        throw new Error(`NewsAPI error: ${data.message}`);
      }
      
      return {
        articles: data.articles
          .filter((article: any) => 
            article.title && 
            article.title !== '[Removed]' && 
            article.description && 
            article.description !== '[Removed]' &&
            this.isWithinSevenDays(article.publishedAt)
          )
          .map((article: any, index: number) => ({
            id: `${country}_${index}_${Date.now()}`,
            title: article.title,
            description: article.description || '',
            url: article.url,
            urlToImage: article.urlToImage || '',
            publishedAt: article.publishedAt,
            source: article.source,
            category: country
          })),
        totalResults: data.totalResults
      };
    } catch (error) {
      console.error(`Error fetching ${country} news:`, error);
      throw new Error(`Failed to fetch ${country} news: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTopHeadlines(country: string, pageSize: number = 20): Promise<NewsResponse> {
    // Check if API key is available
    if (!this.apiKey || this.apiKey.length < 10) {
      throw new Error('News API key not configured or invalid');
    }

    try {
      // Map our country names to NewsAPI country codes
      const countryMap: { [key: string]: string } = {
        'in': 'in',
        'us': 'us',
        'gb': 'gb',
        'ca': 'ca',
        'au': 'au',
        'de': 'de',
        'fr': 'fr',
        'jp': 'jp',
        'kr': 'kr',
        'br': 'br',
        'mx': 'mx'
      };

      const mappedCountry = countryMap[country.toLowerCase()] || 'us';

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const fromDate = sevenDaysAgo.toISOString().split('T')[0];

      const params = new URLSearchParams({
        country: mappedCountry,
        from: fromDate,
        pageSize: Math.min(pageSize, 20).toString(), // Increase back to 20 for more content
        sortBy: 'publishedAt',
        apiKey: this.apiKey
      });

      console.log(`Making News API request: ${country}, pageSize: ${Math.min(pageSize, 20)}`);

      const response = await fetch(`${this.baseUrl}/top-headlines?${params}`);
      
      if (!response.ok) {
        if (response.status === 426) {
          throw new Error('News API rate limit exceeded. Please try again later or upgrade your API plan.');
        } else if (response.status === 401) {
          throw new Error('Invalid News API key. Please check your API key configuration.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment before trying again.');
        }
        throw new Error(`NewsAPI error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.status === 'error') {
        throw new Error(`NewsAPI error: ${data.message}`);
      }
      
      return {
        articles: data.articles
          .filter((article: any) => 
            article.title && 
            article.title !== '[Removed]' && 
            article.description && 
            article.description !== '[Removed]' &&
            this.isWithinSevenDays(article.publishedAt)
          )
          .map((article: any, index: number) => ({
            id: `headline_${index}_${Date.now()}`,
            title: article.title,
            description: article.description || '',
            url: article.url,
            urlToImage: article.urlToImage || '',
            publishedAt: article.publishedAt,
            source: article.source,
            category: 'general'
          })),
        totalResults: data.totalResults
      };
    } catch (error) {
      console.error('Error fetching top headlines:', error);
      throw new Error(`Failed to fetch top headlines: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async searchNews(query: string, pageSize: number = 10): Promise<NewsResponse> {
    // Check if API key is available
    if (!this.apiKey || this.apiKey.length < 10) {
      throw new Error('News API key not configured or invalid');
    }

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const fromDate = sevenDaysAgo.toISOString().split('T')[0];

      const params = new URLSearchParams({
        q: query,
        from: fromDate,
        pageSize: Math.min(pageSize, 20).toString(), // Increase back to 20 for more content
        sortBy: 'publishedAt',
        language: 'en',
        apiKey: this.apiKey
      });

      console.log(`Making News API request: ${query}, pageSize: ${Math.min(pageSize, 20)}`);

      const response = await fetch(`${this.baseUrl}/everything?${params}`);
      
      if (!response.ok) {
        if (response.status === 426) {
          throw new Error('News API rate limit exceeded. Please try again later or upgrade your API plan.');
        } else if (response.status === 401) {
          throw new Error('Invalid News API key. Please check your API key configuration.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment before trying again.');
        }
        throw new Error(`NewsAPI error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.status === 'error') {
        throw new Error(`NewsAPI error: ${data.message}`);
      }
      
      return {
        articles: data.articles
          .filter((article: any) => 
            article.title && 
            article.title !== '[Removed]' && 
            article.description && 
            article.description !== '[Removed]' &&
            this.isWithinSevenDays(article.publishedAt)
          )
          .map((article: any, index: number) => ({
            id: `search_${index}_${Date.now()}`,
            title: article.title,
            description: article.description || '',
            url: article.url,
            urlToImage: article.urlToImage || '',
            publishedAt: article.publishedAt,
            source: article.source,
            category: 'search'
          })),
        totalResults: data.totalResults
      };
    } catch (error) {
      console.error('Error searching news:', error);
      throw new Error(`Failed to search news: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const newsService = new NewsService();

// Convenience functions
export const getNewsByCategory = (category: string, country: string, pageSize?: number) => 
  newsService.getNewsByCategory(category, country, pageSize);

export const getNewsByCountry = (country: string, pageSize?: number) => 
  newsService.getNewsByCountry(country, pageSize);

export const getTopHeadlines = (country: string, pageSize?: number) => 
  newsService.getTopHeadlines(country, pageSize);

export const searchNews = (query: string, pageSize?: number) => 
  newsService.searchNews(query, pageSize);
