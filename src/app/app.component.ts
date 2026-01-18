import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameComponent } from './game/game.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, GameComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  currentTab: string = 'play';

  player1: string = '';
  player2: string = '';
  shape1: string = 'X';
  shape2: string = 'O';
  gameStarted: boolean = false;

  startGame() {
    if (this.player1 && this.player2 && this.shape1 !== this.shape2) {
      this.gameStarted = true;
    } else {
      alert('Enter names and choose different shapes.');
    }
  }
}
