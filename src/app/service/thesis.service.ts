// src/app/services/thesis.service.ts
import { Injectable } from '@angular/core';
import { Thesis } from '../models/thesis.model';

@Injectable({
  providedIn: 'root'
})
export class ThesisService {
  private readonly STORAGE_KEY = 'bu_tabaco_theses';

  constructor() { }

  async getAllTheses(): Promise<Thesis[]> {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        const theses = JSON.parse(data);
        return theses.sort((a: Thesis, b: Thesis) =>
          b.year - a.year || a.title.localeCompare(b.title)
        );
      }
      return [];
    } catch (error) {
      console.error('Error loading theses:', error);
      return [];
    }
  }

  async getThesisById(id: string): Promise<Thesis | null> {
    const theses = await this.getAllTheses();
    return theses.find(t => t.id === id) || null;
  }

  async addThesis(thesis: Thesis): Promise<boolean> {
    try {
      const theses = await this.getAllTheses();
      thesis.id = Date.now().toString();
      thesis.dateAdded = new Date().toISOString();
      theses.push(thesis);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(theses));
      return true;
    } catch (error) {
      console.error('Error adding thesis:', error);
      return false;
    }
  }

  async updateThesis(thesis: Thesis): Promise<boolean> {
    try {
      const theses = await this.getAllTheses();
      const index = theses.findIndex(t => t.id === thesis.id);
      if (index !== -1) {
        theses[index] = thesis;
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(theses));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating thesis:', error);
      return false;
    }
  }

  async deleteThesis(id: string): Promise<boolean> {
    try {
      const theses = await this.getAllTheses();
      const filtered = theses.filter(t => t.id !== id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting thesis:', error);
      return false;
    }
  }

  async searchTheses(query: string): Promise<Thesis[]> {
    const theses = await this.getAllTheses();
    const term = query.toLowerCase();
    return theses.filter(thesis =>
      thesis.title.toLowerCase().includes(term) ||
      thesis.authors.toLowerCase().includes(term) ||
      thesis.keywords.toLowerCase().includes(term) ||
      thesis.abstract.toLowerCase().includes(term)
    );
  }
}