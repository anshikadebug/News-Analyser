import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface AnalysisResult {
  url: string;
  hostname: string;
  title: string;
  verdict: string;
  riskScore: number;
  confidence: string;
  reasons: string[];
  preview: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  newsUrl = signal('');
  isLoading = signal(false);
  errorMessage = signal('');
  result = signal<AnalysisResult | null>(null);

  constructor(private http: HttpClient) {}

  analyseLink(): void {
    const url = this.newsUrl().trim();

    if (!url) {
      this.errorMessage.set('Paste a news article link first.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.result.set(null);

    this.http.post<AnalysisResult>('/api/analyse', { url }).subscribe({
      next: (result) => {
        this.result.set(result);
        this.isLoading.set(false);
      },
      error: (error) => {
        if (error.status === 0 || error.status === 502 || error.status === 504) {
          this.errorMessage.set('Backend is not running. In VS Code terminal run: npm.cmd run dev');
        } else {
          this.errorMessage.set(error.error?.error || 'Could not analyse this link.');
        }
        this.isLoading.set(false);
      }
    });
  }

  updateNewsUrl(value: string): void {
    this.newsUrl.set(value);
  }

  verdictClass(verdict: string): string {
    if (verdict === 'High Fake Risk') {
      return 'danger';
    }
    if (verdict === 'Needs Verification') {
      return 'warning';
    }
    return 'success';
  }
}
