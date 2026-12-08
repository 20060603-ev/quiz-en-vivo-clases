export interface Game {
  id: number;
  quizId: number;
  status: 'waiting' | 'active' | 'finished';
}
