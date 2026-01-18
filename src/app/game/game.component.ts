import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css']
})
export class GameComponent implements OnInit {
  @Input() player1: string = 'Player 1';
  @Input() player2: string = 'Player 2';
  @Input() shape1: string = 'X';
  @Input() shape2: string = 'O';

  board: string[][] = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
  ];
  currentPlayer: string = '';
  currentShape: string = '';
  winner: string = '';
  draw: boolean = false;
  winningLine: number[][] = [];
  gameHistory: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.currentPlayer = this.player1;
    this.currentShape = this.shape1;
    this.getGameHistory();
  }

  makeMove(row: number, col: number): void {
    if (!this.board[row][col] && !this.winner) {
      this.board[row][col] = this.currentShape;
      if (this.checkWinner()) {
        this.winner = this.currentPlayer;
        this.saveGameResult();
        return;
      }
      if (this.board.flat().every(cell => cell !== '')) {
        this.draw = true;
        this.saveGameResult();
        return;
      }
      this.switchPlayer();
    }
  }

  switchPlayer(): void {
    if (this.currentPlayer === this.player1) {
      this.currentPlayer = this.player2;
      this.currentShape = this.shape2;
    } else {
      this.currentPlayer = this.player1;
      this.currentShape = this.shape1;
    }
  }

  checkWinner(): boolean {
    const lines = [
      [[0,0], [0,1], [0,2]],
      [[1,0], [1,1], [1,2]],
      [[2,0], [2,1], [2,2]],
      [[0,0], [1,0], [2,0]],
      [[0,1], [1,1], [2,1]],
      [[0,2], [1,2], [2,2]],
      [[0,0], [1,1], [2,2]],
      [[0,2], [1,1], [2,0]],
    ];

    for (const line of lines) {
      const [[a1,b1], [a2,b2], [a3,b3]] = line;
      if (this.board[a1][b1] && this.board[a1][b1] === this.board[a2][b2] && this.board[a1][b1] === this.board[a3][b3]) {
        this.winningLine = line;
        return true;
      }
    }
    return false;
  }

  isWinningCell(row: number, col: number): boolean {
    return this.winningLine.some(pos => pos[0] === row && pos[1] === col);
  }

  resetGame(): void {
    this.board = [
      ['', '', ''],
      ['', '', ''],
      ['', '', '']
    ];
    this.currentPlayer = this.player1;
    this.currentShape = this.shape1;
    this.winner = '';
    this.draw = false;
    this.winningLine = [];
  }

  getRow(index: number): number {
    return Math.floor(index / 3);
  }

  getCol(index: number): number {
    return index % 3;
  }

  saveGameResult(): void {
    const gameData = {
      player1: this.player1,
      player2: this.player2,
      winner: this.winner || 'Draw',
      moves: this.board
    };

    this.http.post('http://localhost:3000/save-game', gameData)
      .subscribe({
        next: (res) => console.log('Game saved:', res),
        error: (err) => console.error('Error saving game:', err)
      });
  }

  getGameHistory(): void {
    this.http.get<any[]>('http://localhost:3000/games')
      .subscribe({
        next: (games) => {
          this.gameHistory = games;
          console.log('Game history:', games);
        },
        error: (err) => console.error('Error fetching games:', err)
      });
  }
}
