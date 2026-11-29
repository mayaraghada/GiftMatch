import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
  interests: string[] = [];

  allGifts: Gift[] = [];
  results: Gift[] = [];
  searched = false;
  errorMessage = '';
  formError = '';

  constructor(private giftService:GiftService,private cdr:ChangeDetectorRef) {}

  ngOnInit() {
    this.giftService.getGifts().subscribe({
      next:(data)=>{
        this.allGifts = data;
        this.interests = [...new Set(data.map(gift=>gift.interest?.trim()).filter(Boolean))].sort();
        this.cdr.detectChanges();
      },
      error:()=>{
        this.errorMessage = "Impossible de charger les cadeaux. L'API est-elle lancée ?";
      }
    });
  }

  search() {
    const hasCriteria = this.occasion !== '' || this.age !== null || this.budget !== null || this.interest !== '';

    if (!hasCriteria) {
      this.formError = 'Veuillez remplir au moins un critère.';
      this.results = [];
      this.searched = false;
      return;
    }

    this.formError = '';

    this.results = this.allGifts.filter(gift=>{
      const okOccasion = this.occasion === '' || gift.occasion === this.occasion;
      const okBudget = this.budget === null || gift.price <= this.budget;
      const okInterest = this.interest === '' || gift.interest === this.interest;
      const okAge = this.age === null || this.ageMatches(gift.age, this.age);

      return okOccasion && okBudget && okInterest && okAge;
    });

    this.searched = true;
  }

  ageMatches(range:string,age:number):boolean {
    const [min,max] = range.split('-').map(Number);
    return age >= min && age <= max;
  }

  reset() {
    this.occasion = '';
    this.age = null;
    this.budget = null;
    this.interest = '';
    this.results = [];
    this.searched = false;
    this.formError = '';
  }
}
