
import { Component, OnInit, signal } from '@angular/core';
import { GiftService } from '../../services/gift';
import { Gift } from '../../models/gift';

@Component({
  selector: 'app-categories',
  imports: [],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {
  categories = [
    { name:'Technologie', image:'images/categories/technologie.jpg' },
    { name:'Mode', image:'images/categories/mode.jpg' },
    { name:'Beauté', image:'images/categories/beaute.jpg' },
    { name:'Maison', image:'images/categories/maison.jpg' },
    { name:'Loisirs', image:'images/categories/loisirs.jpg' },
    { name:'Livres', image:'images/categories/livres.jpg' },
    { name:'Sport', image:'images/categories/sport.jpg' }
  ];

  selectedCategory = signal<string|null>(null);
  gifts = signal<Gift[]>([]);
  errorMessage = signal('');

  constructor(private giftService:GiftService) {}

  ngOnInit() {
    this.giftService.getGifts().subscribe({
      next:(data)=>{
        this.gifts.set(data);
      },
      error:()=>{
        this.errorMessage.set("Impossible de charger les cadeaux.");
      }
    });
  }

  selectCategory(category:string) {
    if(this.selectedCategory()===category) {
      this.selectedCategory.set(null);
    } else {
      this.selectedCategory.set(category);
    }
  }

  filteredGifts() {
    return this.gifts().filter(
      gift=>gift.category===this.selectedCategory()
    );
  }
}
