    // src/app/app.component.ts
import { Component, OnInit } from '@angular/core';
import { ThesisService } from './services/thesis.service';
import { AuthService } from './services/auth.service';
import { Thesis } from './models/thesis.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'E-Thesis Portal - BU Tabaco Fisheries';

  theses: Thesis[] = [];
  filteredTheses: Thesis[] = [];

  searchTerm: string = '';
  selectedYear: string = 'all';
  selectedAdviser: string = 'all';

  selectedThesis: Thesis | null = null;
  showAddForm: boolean = false;
  showBulkImport: boolean = false;
  showStats: boolean = false;
  showLogin: boolean = false;

  years: number[] = [];
  advisers: string[] = [];

  newThesis: Thesis = this.getEmptyThesis();
  bulkImportText: string = '';

  loginForm = {
    username: '',
    password: ''
  };

  constructor(
    public thesisService: ThesisService,
    public authService: AuthService
  ) {
    this.years = Array.from({ length: 11 }, (_, i) => 2025 - i);
  }

  ngOnInit(): void {
    this.loadTheses();
  }

  async loadTheses(): Promise<void> {
    this.theses = await this.thesisService.getAllTheses();
    this.filterTheses();
    this.updateAdvisers();
  }

  filterTheses(): void {
    let filtered = [...this.theses];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(thesis =>
        thesis.title.toLowerCase().includes(term) ||
        thesis.authors.toLowerCase().includes(term) ||
        thesis.keywords.toLowerCase().includes(term) ||
        thesis.abstract.toLowerCase().includes(term) ||
        thesis.adviser.toLowerCase().includes(term)
      );
    }

    if (this.selectedYear !== 'all') {
      filtered = filtered.filter(thesis => thesis.year === parseInt(this.selectedYear));
    }

    if (this.selectedAdviser !== 'all') {
      filtered = filtered.filter(thesis => thesis.adviser === this.selectedAdviser);
    }

    this.filteredTheses = filtered;
  }

  updateAdvisers(): void {
    const adviserSet = new Set(this.theses.map(t => t.adviser));
    this.advisers = Array.from(adviserSet).sort();
  }

  onSearchChange(): void {
    this.filterTheses();
  }

  onYearChange(): void {
    this.filterTheses();
  }

  onAdviserChange(): void {
    this.filterTheses();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedYear = 'all';
    this.selectedAdviser = 'all';
    this.filterTheses();
  }

  selectThesis(thesis: Thesis): void {
    this.selectedThesis = thesis;
    this.showAddForm = false;
    this.showBulkImport = false;
    this.showStats = false;
  }

  async addThesis(): Promise<void> {
    if (!this.validateThesis(this.newThesis)) {
      alert('Please fill in all required fields');
      return;
    }

    const success = await this.thesisService.addThesis(this.newThesis);
    if (success) {
      alert('Thesis added successfully!');
      this.showAddForm = false;
      this.newThesis = this.getEmptyThesis();
      await this.loadTheses();
    } else {
      alert('Failed to add thesis');
    }
  }

  async deleteThesis(id: string): Promise<void> {
    if (confirm('Are you sure you want to delete this thesis?')) {
      const success = await this.thesisService.deleteThesis(id);
      if (success) {
        alert('Thesis deleted successfully!');
        if (this.selectedThesis?.id === id) {
          this.selectedThesis = null;
        }
        await this.loadTheses();
      }
    }
  }

  async bulkImport(): Promise<void> {
    const lines = this.bulkImportText.trim().split('\n');
    let imported = 0;
    let errors = 0;

    for (const line of lines) {
      if (!line.trim()) continue;

      const parts = line.split('|').map(p => p.trim());
      if (parts.length !== 6) {
        errors++;
        continue;
      }

      const [title, authors, adviser, year, keywords, abstract] = parts;

      const thesis: Thesis = {
        id: Date.now().toString() + Math.random(),
        title,
        authors,
        adviser,
        year: parseInt(year) || new Date().getFullYear(),
        keywords,
        abstract,
        dateAdded: new Date().toISOString()
      };

      const success = await this.thesisService.addThesis(thesis);
      if (success) imported++;
      else errors++;
    }

    alert(`Import complete!\nSuccessfully imported: ${imported}\nErrors: ${errors}`);
    this.bulkImportText = '';
    this.showBulkImport = false;
    await this.loadTheses();
  }

  exportToCSV(): void {
    const headers = ['Title', 'Authors', 'Adviser', 'Year', 'Keywords', 'Abstract'];
    const rows = this.filteredTheses.map(t => [
      t.title,
      t.authors,
      t.adviser,
      t.year.toString(),
      t.keywords,
      t.abstract
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fisheries-theses-${this.selectedYear}.csv`;
    a.click();
  }

  login(): void {
    if (this.authService.login(this.loginForm.username, this.loginForm.password)) {
      alert('Login successful!');
      this.showLogin = false;
      this.loginForm = { username: '', password: '' };
    } else {
      alert('Invalid credentials. Try: admin / admin123');
    }
  }

  logout(): void {
    this.authService.logout();
    this.showAddForm = false;
    this.showBulkImport = false;
    alert('Logged out successfully');
  }

  toggleStats(): void {
    this.showStats = !this.showStats;
    if (this.showStats) {
      this.showAddForm = false;
      this.showBulkImport = false;
      this.selectedThesis = null;
    }
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    if (this.showAddForm) {
      this.showBulkImport = false;
      this.showStats = false;
      this.selectedThesis = null;
    }
  }

  toggleBulkImport(): void {
    this.showBulkImport = !this.showBulkImport;
    if (this.showBulkImport) {
      this.showAddForm = false;
      this.showStats = false;
      this.selectedThesis = null;
    }
  }

  getStatistics() {
    const yearCounts: { [key: number]: number } = {};
    const adviserCounts: { [key: string]: number } = {};
    const keywordCounts: { [key: string]: number } = {};

    this.theses.forEach(thesis => {
      yearCounts[thesis.year] = (yearCounts[thesis.year] || 0) + 1;
      adviserCounts[thesis.adviser] = (adviserCounts[thesis.adviser] || 0) + 1;

      thesis.keywords.split(',').forEach(keyword => {
        const k = keyword.trim().toLowerCase();
        keywordCounts[k] = (keywordCounts[k] || 0) + 1;
      });
    });

    const topKeywords = Object.entries(keywordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const topAdvisers = Object.entries(adviserCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { yearCounts, topKeywords, topAdvisers };
  }

  private getEmptyThesis(): Thesis {
    return {
      id: '',
      title: '',
      authors: '',
      adviser: '',
      year: new Date().getFullYear(),
      keywords: '',
      abstract: '',
      dateAdded: ''
    };
  }

  private validateThesis(thesis: Thesis): boolean {
    return !!(thesis.title && thesis.authors && thesis.adviser &&
              thesis.keywords && thesis.abstract);
  }
}