declare module 'cubejs' {
  class Cube {
    constructor(other?: Cube);
    identity(): void;
    clone(): Cube;
    asString(): string;
    isSolved(): boolean;
    move(alg: string): Cube;
    solve(maxDepth?: number): string;

    static fromString(str: string): Cube;
    static initSolver(): void;
    static random(): Cube;
    static scramble(): string;
    static inverse(alg: string): string;
  }

  export = Cube;
}
