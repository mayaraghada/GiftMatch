import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {
  name = '';
  email = '';
  message = '';
  sent = false;      // devient true après un envoi réussi
  errorMessage='';

  constructor(private http:HttpClient){}

  onSubmit(form: NgForm) {
    if (form.invalid) {
      return;        // formulaire invalide : on n'envoie rien
    }

    const newMessage={
      name:this.name,
      email:this.email,
      message:this.message,
      date:new Date().toISOString()
    };

    this.http.post('http://localhost:3000/messages',newMessage).subscribe({
      next:()=>{
        this.sent=true;
        this.errorMessage='';
        form.resetForm();
      },
      error:()=>{
        this.errorMessage="Impossible d'envoyer le message. Réessayez plus tard.";
      }
    });
  }
}