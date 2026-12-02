import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Component, inject, signal } from "@angular/core";
import { firstValueFrom } from "rxjs";

type TriageResult = {
  provider: string;
  model: string;
  durationMs: number;
  answers: {
    team: { choice: string; probabilities: Record<string, number> };
    urgency: { score: number; probabilities: Record<string, number>; legend: Record<string, string> };
    upset: { noul: number };
  };
};

@Component({
  selector: "app-root",
  styleUrl: "./app.css",
  templateUrl: "./app.html",
})
export class App {
  private readonly http = inject(HttpClient);

  protected readonly samples = [
    "I was charged twice for my order #4521 and I want my money back NOW.",
    "Could you add a dark mode to the dashboard? Would be nice.",
    "The checkout page shows a blank screen after I click Pay. Tried 3 browsers.",
  ];
  protected readonly ticket = signal("");
  protected readonly loading = signal(false);
  protected readonly result = signal<TriageResult | undefined>(undefined);
  protected readonly error = signal("");

  protected async triage(): Promise<void> {
    this.loading.set(true);
    this.error.set("");
    this.result.set(undefined);
    try {
      const result = await firstValueFrom(
        this.http.post<TriageResult>("/api/triage", { ticket: this.ticket() }),
      );
      this.result.set(result);
    } catch (error) {
      const message = error instanceof HttpErrorResponse ? error.error?.error : undefined;
      this.error.set(message ?? "The request failed.");
    } finally {
      this.loading.set(false);
    }
  }

  protected entries(probabilities: Record<string, number>) {
    return Object.entries(probabilities).sort((a, b) => b[1] - a[1]);
  }

  protected percent(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  protected urgencyLabel(result: TriageResult): string {
    const level = Math.round(result.answers.urgency.score);
    return result.answers.urgency.legend[level].split(":")[0];
  }
}
