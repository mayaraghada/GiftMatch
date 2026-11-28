import { Component, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { GiftService } from '../../services/gift';
import { Gift } from '../../models/gift';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

interface VisitorMessage {
  id?:number;
  name:string;
  email:string;
  message:string;
  date:string;
}

@Component({
  selector: 'app-admin',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  // Signaux : pilotent l'affichage
  gifts = signal<Gift[]>([]);
  message = signal('');
  errorMessage = signal('');
  selectedCategory = signal('');
  giftToDelete = signal<Gift | null>(null);
  // Signaux des messages visiteurs 
  messages = signal<VisitorMessage[]>([]);
  showMessages = signal(false);
  messagesError = signal('');
  loadingMessages = signal(false);
  showClearConfirmation=signal(false);
  deletingMessages=signal(false);
  messageToDelete=signal<VisitorMessage|null>(null);
  deletingOneMessage=signal(false);
  searchMessage=signal('');
  searchDate=signal('');

  // Listes des menus déroulants
  categories = ['Technologie', 'Mode', 'Beauté', 'Maison', 'Loisirs', 'Livres', 'Sport'];
  occasions = ['Anniversaire', 'Fête des mères', 'Pendaison de crémaillère', "Fête de fin d'année"];
  interests = [
    'Musique', 'Sport', 'Informatique', 'Mode', 'Bien-être', 'Parfums',
    'Maquillage', 'Décoration', 'Cuisine', 'Lecture', 'Jeux', 'Dessin'
  ];

  // Formulaire
  giftForm: Gift = this.emptyGift();
  editing = false;
  showForm = false;

constructor(
  private auth:AuthService,
  private router:Router,
  private giftService:GiftService,
  private http:HttpClient
) {}

  ngOnInit() {
    this.loadGifts();
  }

  emptyGift(): Gift {
    return {
      name: '',
      category: '',
      price: 0,
      occasion: '',
      age: '',
      interest: '',
      description: '',
      image: ''
    };
  }

  // ---------- READ ----------
  loadGifts() {
    this.giftService.getGifts().subscribe({
      next: (data) => {
        this.gifts.set(data);
      },
      error: () => {
        this.errorMessage.set("Impossible de charger les cadeaux. L'API est-elle lancée ?");
      }
    });
  }

  // ---------- FILTRE ----------
  filteredGifts(): Gift[] {
    const cat = this.selectedCategory();
    if (cat === '') {
      return this.gifts();
    }
    return this.gifts().filter(gift => gift.category === cat);
  }

  onCategoryChange(value: string) {
    this.selectedCategory.set(value);
  }

  // ---------- FORMULAIRE ----------
  startAdd() {
    this.giftForm = this.emptyGift();
    this.editing = false;
    this.showForm = true;
    this.message.set('');
    this.scrollToForm();
  }

  startEdit(gift: Gift) {
    this.giftForm = { ...gift };
    this.editing = true;
    this.showForm = true;
    this.message.set('');
    this.scrollToForm();
  }

  private scrollToForm() {
    setTimeout(() => {
      document.getElementById('gift-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 0);
  }

  cancel() {
    this.showForm = false;
    this.giftForm = this.emptyGift();
  }

  // ---------- CREATE / UPDATE ----------
  save(form: NgForm) {
    if (form.invalid) {
      return;
    }

    if (this.editing) {
      this.giftService.updateGift(this.giftForm).subscribe({
        next: () => {
          this.message.set('✅ Cadeau modifié.');
          this.afterSave();
        },
        error: () => {
          this.errorMessage.set('Erreur lors de la modification.');
        }
      });
    } else {
      this.giftService.addGift(this.giftForm).subscribe({
        next: () => {
          this.message.set('✅ Cadeau ajouté.');
          this.afterSave();
        },
        error: () => {
          this.errorMessage.set("Erreur lors de l'ajout.");
        }
      });
    }
  }

  private afterSave() {
    this.errorMessage.set('');
    this.showForm = false;
    this.giftForm = this.emptyGift();
    this.loadGifts();
  }

  // ---------- DELETE ----------
  askDelete(gift: Gift) {
    this.giftToDelete.set(gift);
  }

  cancelDelete() {
    this.giftToDelete.set(null);
  }

  confirmDelete() {
    const gift = this.giftToDelete();
    if (!gift) {
      return;
    }
    this.giftToDelete.set(null);

    this.giftService.deleteGift(gift.id!).subscribe({
      next: () => {
        this.message.set('🗑️ Cadeau supprimé.');
        this.errorMessage.set('');
        this.loadGifts();
      },
      error: () => {
        this.errorMessage.set('Erreur lors de la suppression.');
      }
    });
  }
  
  // Chargement des messages visiteurs
  loadMessages() {
    this.loadingMessages.set(true);
    this.messagesError.set('');

    this.http.get<VisitorMessage[]>('http://localhost:3000/messages').subscribe({
      next:(data)=>{
        this.messages.set(data);
        this.loadingMessages.set(false);
      },
      error:()=>{
        this.messagesError.set("Impossible de charger les messages.");
        this.loadingMessages.set(false);
      }
    });
  }

  toggleMessages() {
    this.showMessages.update(value=>!value);

    if(this.showMessages()) {
      this.loadMessages();
    }
  }

  formatDate(date:string):string {
    return new Date(date).toLocaleString('fr-FR');
  }

  // Supprimer tous les messages reçu par les visiteurs
  askClearMessages() {
    this.showClearConfirmation.set(true);
  }

  cancelClearMessages() {
    this.showClearConfirmation.set(false);
  }

  confirmClearMessages() {
    const currentMessages=this.messages();

    if(currentMessages.length===0) {
      this.showClearConfirmation.set(false);
      return;
    }

    this.deletingMessages.set(true);

    const requests=currentMessages.map(msg=>
      this.http.delete(`http://localhost:3000/messages/${msg.id}`)
    );

    forkJoin(requests).subscribe({
      next:()=>{
        this.messages.set([]);
        this.showClearConfirmation.set(false);
        this.deletingMessages.set(false);
      },
      error:()=>{
        this.messagesError.set("Impossible de supprimer tous les messages.");
        this.deletingMessages.set(false);
      }
    });
  }
  
  // Supprimer chaque message seule
  askDeleteMessage(msg:VisitorMessage) {
    this.messageToDelete.set(msg);
  }

  cancelDeleteMessage() {
    this.messageToDelete.set(null);
  }

  confirmDeleteMessage() {
    const msg=this.messageToDelete();

    if(!msg || !msg.id) {
      return;
    }

    this.deletingOneMessage.set(true);

    this.http.delete(`http://localhost:3000/messages/${msg.id}`).subscribe({
      next:()=>{
        this.messages.update(list=>list.filter(item=>item.id!==msg.id));
        this.messageToDelete.set(null);
        this.deletingOneMessage.set(false);
      },
      error:()=>{
        this.messagesError.set("Impossible de supprimer ce message.");
        this.deletingOneMessage.set(false);
      }
    });
  }

  filteredMessages() {
    const search=this.searchMessage().toLowerCase().trim();
    const date=this.searchDate();

    return this.messages().filter(msg=>{
      const matchesText=
        msg.name.toLowerCase().includes(search) ||
        msg.email.toLowerCase().includes(search);

      const messageDate=new Date(msg.date);
      const year=messageDate.getFullYear();
      const month=String(messageDate.getMonth()+1).padStart(2,'0');
      const day=String(messageDate.getDate()).padStart(2,'0');
      const formattedDate=`${year}-${month}-${day}`;

      const matchesDate=!date || formattedDate===date;

      return matchesText && matchesDate;
    });
  }

  // ---------- DÉCONNEXION ----------
  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}