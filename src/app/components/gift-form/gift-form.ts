import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GiftService } from '../../services/gift';
import { Gift } from '../../models/gift';

@Component({
  selector: 'app-gift-form',
  imports: [FormsModule],
  templateUrl: './gift-form.html',
  styleUrl: './gift-form.css'
})
export class GiftForm implements OnInit {
  occasion = '';
  age: number | null = null;
  budget: number | null = null;
  interest = '';

  occasions = ['Anniversaire', 'Fête des mères', 'Pendaison de crémaillère', "Fête de fin d'année"];
  interests = ['Bien-être','Cuisine','Dessin','Décoration','Informatique','Jeux','Lecture','Maquillage','Mode','Musique','Parfums','Sport'];

  allGifts: Gift[] = [];
  results: Gift[] = [];
  suggestions: Gift[] = [];      // cadeaux proposés quand aucune correspondance exacte
  fallbackMessage = '';
  searched = false;
  errorMessage = '';
  formError = '';

  private readonly MAX_SUGGESTIONS = 6;

  constructor(private giftService: GiftService) {}

  ngOnInit() {
    this.giftService.getGifts().subscribe({
      next: (data) => {
        this.allGifts = data;
      },
      error: () => {
        this.errorMessage = "Impossible de charger les cadeaux. L'API est-elle lancée ?";
      }
    });
  }

  // Liste affichée : résultats exacts, sinon suggestions de secours
  get displayedGifts(): Gift[] {
    return this.results.length > 0 ? this.results : this.suggestions;
  }

  search() {
    const hasCriteria =
      this.occasion !== '' ||
      this.age !== null ||
      this.budget !== null ||
      this.interest !== '';

    if (!hasCriteria) {
      this.setError('Veuillez remplir au moins un critère.');
      return;
    }

    if (this.age !== null && (this.age < 1 || this.age > 120)) {
      this.setError("Veuillez saisir un âge entre 1 et 120 ans.");
      return;
    }

    if (this.budget !== null && this.budget <= 0) {
      this.setError('Veuillez saisir un budget supérieur à 0 DT.');
      return;
    }

    this.formError = '';
    this.suggestions = [];
    this.fallbackMessage = '';

    // 1) Recherche exacte
    this.results = this.filterGifts(true, true, true, true);

    // 2) Aucun résultat : on assouplit les critères, étape par étape
    if (this.results.length === 0) {
      this.buildSuggestions();
    }

    this.searched = true;
    this.scrollToResults();      // ← AJOUT : défilement vers les résultats
  }

  private filterGifts(useOccasion: boolean, useAge: boolean, useBudget: boolean, useInterest: boolean): Gift[] {
    return this.allGifts.filter(gift => {
      const okOccasion = !useOccasion || this.occasion === '' || gift.occasion === this.occasion;
      const okBudget = !useBudget || this.budget === null || gift.price <= this.budget;
      const okInterest = !useInterest || this.interest === '' || gift.interest === this.interest;
      const okAge = !useAge || this.age === null || this.ageMatches(gift.age, this.age);

      return okOccasion && okBudget && okInterest && okAge;
    });
  }

  private buildSuggestions() {
    // Du plus proche de la recherche au plus éloigné
    const steps = [
      { occ: true,  age: true,  bud: false, int: true,  msg: "Aucun cadeau dans ce budget. Voici les moins chers qui correspondent à vos autres critères." },
      { occ: true,  age: false, bud: true,  int: true,  msg: "Aucun cadeau pour cet âge précis. Voici des idées pour la même occasion et le même centre d'intérêt." },
      { occ: true,  age: false, bud: false, int: true,  msg: "Aucun cadeau ne correspond à l'âge et au budget. Voici des idées pour la même occasion et le même centre d'intérêt." },
      { occ: true,  age: true,  bud: true,  int: false, msg: "Aucun cadeau pour ce centre d'intérêt. Voici des idées pour la même occasion, le même âge et le même budget." },
      { occ: false, age: true,  bud: true,  int: true,  msg: "Aucun cadeau pour cette occasion. Voici des idées pour le même centre d'intérêt, le même âge et le même budget." },
      { occ: false, age: false, bud: true,  int: false, msg: "Aucune correspondance exacte. Voici des idées dans votre budget." }
    ];

    for (const step of steps) {
      const found = this.filterGifts(step.occ, step.age, step.bud, step.int);
      if (found.length > 0) {
        this.suggestions = this.cheapestFirst(found);
        this.fallbackMessage = step.msg;
        return;
      }
    }

    // Dernier recours : les cadeaux les moins chers de la base
    this.suggestions = this.cheapestFirst(this.allGifts);
    this.fallbackMessage = "Aucune correspondance exacte. Voici quelques idées pour vous inspirer.";
  }

  private cheapestFirst(list: Gift[]): Gift[] {
    return [...list]
      .sort((a, b) => a.price - b.price)
      .slice(0, this.MAX_SUGGESTIONS);
  }

  private setError(message: string) {
    this.formError = message;
    this.results = [];
    this.suggestions = [];
    this.fallbackMessage = '';
    this.searched = false;
  }

  // ← AJOUT : fait défiler la page jusqu'aux résultats
  private scrollToResults() {
    setTimeout(() => {
      document.getElementById('resultats')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }

  ageMatches(range: string, age: number): boolean {
    const [min, max] = range.split('-').map(Number);
    return age >= min && age <= max;
  }

  // Image de remplacement si le fichier est introuvable
  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.onerror = null; // évite une boucle infinie
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>" +
      "<rect width='100%' height='100%' fill='#F5EDF0'/>" +
      "<text x='50%' y='50%' font-size='90' text-anchor='middle' dominant-baseline='central'>🎁</text>" +
      "</svg>";
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  reset() {
    this.occasion = '';
    this.age = null;
    this.budget = null;
    this.interest = '';
    this.results = [];
    this.suggestions = [];
    this.fallbackMessage = '';
    this.searched = false;
    this.formError = '';
  }
}