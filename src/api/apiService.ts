import axiosClient from './axiosClient';
import {
  // Timovi
  type TimDto, type CreateTimDto, type UpdateTimDto,
  // Igraci
  type IgracDto, type CreateIgracDto, type UpdateIgracDto,
  // Utakmice
  type UtakmicaDto, type CreateUtakmicaDto, type UpdateUtakmicaDto,
  // Statistike
  type StatistikaIgracaDto, type CreateStatistikaIgracaDto, type UpdateStatistikaIgracaDto,
  // Auth
  type LoginRequest, type LoginResult
} from '../types';

export const apiService = {
  // ==========================================
  // 1. TIMOVI KONTROLER (api/timovi)
  // ==========================================
  timovi: {
    getAll: async () => {
      const response = await axiosClient.get<TimDto[]>('/timovi');
      return response.data;
    },
    getById: async (id: number) => {
      const response = await axiosClient.get<TimDto>(`/timovi/${id}`);
      return response.data;
    },
    create: async (data: CreateTimDto) => {
      const response = await axiosClient.post<TimDto>('/timovi', data);
      return response.data;
    },
    update: async (id: number, data: UpdateTimDto) => {
      const response = await axiosClient.put<TimDto>(`/timovi/${id}`, data);
      return response.data;
    },
    delete: async (id: number) => {
      const response = await axiosClient.delete<string>(`/timovi/${id}`);
      return response.data; // Vraća tekstualnu poruku "Uspesno obrisan tim!"
    }
  },

  // ==========================================
  // 2. IGRACI KONTROLER (api/igraci)
  // ==========================================
  igraci: {
    getAll: async () => {
      const response = await axiosClient.get<IgracDto[]>('/igraci');
      return response.data;
    },
    getById: async (id: number) => {
      const response = await axiosClient.get<IgracDto>(`/igraci/${id}`);
      return response.data;
    },
    getByTim: async (timId: number) => {
      const response = await axiosClient.get<IgracDto[]>(`/igraci/tim/${timId}`);
      return response.data;
    },
    create: async (data: CreateIgracDto) => {
      const response = await axiosClient.post<IgracDto>('/igraci', data);
      return response.data;
    },
    update: async (id: number, data: UpdateIgracDto) => {
      const response = await axiosClient.put<IgracDto>(`/igraci/${id}`, data);
      return response.data;
    },
    delete: async (id: number) => {
      await axiosClient.delete(`/igraci/${id}`);
    }
  },

  // ==========================================
  // 3. UTAKMICE KONTROLER (api/utakmice)
  // ==========================================
  utakmice: {
    getAll: async () => {
      const response = await axiosClient.get<UtakmicaDto[]>('/utakmice');
      return response.data;
    },
    getById: async (id: number) => {
      const response = await axiosClient.get<UtakmicaDto>(`/utakmice/${id}`);
      return response.data;
    },
    create: async (data: CreateUtakmicaDto) => {
      const response = await axiosClient.post<UtakmicaDto>('/utakmice', data);
      return response.data;
    },
    update: async (id: number, data: UpdateUtakmicaDto) => {
      const response = await axiosClient.put<UtakmicaDto>(`/utakmice/${id}`, data);
      return response.data;
    }
  },

  // ==========================================
  // 4. STATISTIKE IGRACA KONTROLER (api/statistikeigraca)
  // ==========================================
  statistikeIgraca: {
    getAll: async () => {
      const response = await axiosClient.get<StatistikaIgracaDto[]>('/statistikeigraca');
      return response.data;
    },

    getByIgrac: async (igracId: number) => {
      const response = await axiosClient.get<StatistikaIgracaDto[]>(`/statistikeigraca/igrac/${igracId}`);
      return response.data;
    },
    getById: async (id: number) => {
      const response = await axiosClient.get<StatistikaIgracaDto>(`/statistikeigraca/${id}`);
      return response.data;
    },
    create: async (data: CreateStatistikaIgracaDto) => {
      const response = await axiosClient.post<StatistikaIgracaDto>('/statistikeigraca', data);
      return response.data;
    },
    update: async (id: number, data: UpdateStatistikaIgracaDto) => {
      const response = await axiosClient.put<StatistikaIgracaDto>(`/statistikeigraca/${id}`, data);
      return response.data;
    }
  },

  // ==========================================
  // 5. AUTH KONTROLER (api/auth)
  // ==========================================
  auth: {
    login: async (data: LoginRequest) => {
      const response = await axiosClient.post<LoginResult>('/auth/login', data);
      return response.data; // Vraća Token, TimId, NazivTima i status uspeha
    }
  }
};