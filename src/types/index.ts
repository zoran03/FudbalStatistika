// ==========================================
// 1. TIM DTOs
// ==========================================
export interface TimDto {
  timId: number;
  naziv: string;
  drzava: string;
  godinaOsnivanja: number;
  username: string;
}

export interface CreateTimDto {
  naziv: string;
  drzava: string;
  godinaOsnivanja: number;
  username: string;
  password: string;
}

export interface UpdateTimDto {
  naziv?: string;
  drzava?: string;
  godinaOsnivanja?: number;
  username?: string;
  password?: string;
}

// ==========================================
// 2. IGRAC DTOs
// ==========================================
export interface IgracDto {
  igracId: number;
  ime: string;
  prezime: string;
  godine: number;
  pozicija: string;
  timNaziv: string;
}

export interface CreateIgracDto {
  ime: string;
  prezime: string;
  godine: number;
  pozicija: string;
  timNaziv: string;
}

export interface UpdateIgracDto {
  ime?: string;
  prezime?: string;
  godine?: number;
  pozicija?: string;
  timNaziv?: string;
}

// ==========================================
// 3. UTAKMICA DTOs
// ==========================================
export interface UtakmicaDto {
  utakmicaId: number;
  stadion: string;
  takmicenje: string;
  status: string;
  datumIgranja: string; // JSON prenosi DateTime kao string
}

export interface CreateUtakmicaDto {
  stadion: string;
  takmicenje: string;
  status: string;
  datumIgranja: string;
}

export interface UpdateUtakmicaDto {
  stadion?: string;
  takmicenje?: string;
  status?: string;
  datumIgranja?: string;
}

// ==========================================
// 4. STATISTIKA IGRACA DTOs
// ==========================================
export interface StatistikaIgracaDto {
  statistikaIgracaId: number;
  golovi: number;
  asistencije: number;
  karton: string;
  igracUtakmice: boolean;
  igracId: number;
  utakmicaId: number;
}

export interface CreateStatistikaIgracaDto {
  golovi: number;
  asistencije: number;
  karton: string;
  igracUtakmice: boolean;
  igracId: number;
  utakmicaId: number;
}

export interface UpdateStatistikaIgracaDto {
  golovi?: number;
  asistencije?: number;
  karton?: string;
  igracUtakmice?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResult {
  isSuccess: boolean;
  token: string;
  timId: number;
  nazivTima: string;
  errorMessage?: string;
}