import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { GiftService } from '../../services/gift';
import { Gift } from '../../models/gift';

@Component({
  selector: 'app-all-gifts',
  imports: [FormsModule, RouterLink, Header, Footer],
  templateUrl: './all-gifts.html',
  styleUrl: './all-gifts.css'
})
export class AllGifts implements OnInit {
  gifts = signal<Gift[]>([]);
  filteredGifts = signal<Gift[]>([]);
  searchTerm = '';
  selectedCategory = '';
  loading = signal(true);

  categories = ['Technologie', 'Mode', 'Beauté', 'Maison', 'Loisirs', 'Livres', 'Sport'];

  constructor(private giftService:GiftService) {}

  ngOnInit() {
    this.giftService.getGifts().subscribe({
      next:(data)=>{
        this.gifts.set(data);
        this.filteredGifts.set(data);
        this.loading.set(false);
      },
      error:()=>{
        this.loading.set(false);
        console.log('Impossible de charger les cadeaux.');
      }
    });
  }

  filterGifts() {
    const filtered = this.gifts().filter(gift=>{
      const matchesName = gift.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = this.selectedCategory === '' || gift.category === this.selectedCategory;

      return matchesName && matchesCategory;
    });

    this.filteredGifts.set(filtered);
  }
}