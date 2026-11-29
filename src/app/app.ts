import { Component, HostListener, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  showScrollTop = signal(false);

  ngOnInit() {
    if (window.location.hash) {
      history.replaceState(null,'',window.location.pathname+window.location.search);
      window.scrollTo(0,0);
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    this.showScrollTop.set(window.scrollY > 300);
  }

  scrollToTop() {
    window.scrollTo({ top:0, behavior:'smooth' });
  }
}
