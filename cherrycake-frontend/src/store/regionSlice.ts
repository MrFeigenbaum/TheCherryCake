import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { FALLBACK_REGIONS, FALLBACK_REGION_MAP, type RegionInfo } from '../constants/regions';

export type Region = RegionInfo;
type RegionCode = string;

export type RegionState = {
  code: RegionCode;
  selected: RegionCode;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  vatRate: number;
  regions: Region[];
};

export type RegionDetails = {
  code: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  vatRate: number;
};

const countries: Record<string, RegionInfo> = FALLBACK_REGION_MAP;

const isValidRegionCode = (value: string): boolean => /^[A-Z]{3}$/.test(value);

const isFallbackRegion = (value: string): boolean =>
  Object.prototype.hasOwnProperty.call(countries, value);

function readSavedRegion(): string | null {
  try {
    return localStorage.getItem('cc_region');
  } catch {
    return null;
  }
}

const savedRegion = readSavedRegion();
const envRegion = import.meta.env.VITE_DEFAULT_REGION || 'UZB';

const initialCode: RegionCode =
  savedRegion && isValidRegionCode(savedRegion)
    ? savedRegion
    : isFallbackRegion(envRegion)
      ? envRegion
      : 'UZB';

const initialCountry = countries[initialCode] ?? countries.UZB;

const initialRegionState: RegionState = {
  code: initialCode,
  selected: initialCode,
  name: initialCountry.name,
  currencyCode: initialCountry.currencyCode,
  currencySymbol: initialCountry.currencySymbol,
  vatRate: initialCountry.vatRate,
  regions: FALLBACK_REGIONS,
};

export const regionSlice = createSlice({
  name: 'region',
  initialState: initialRegionState,
  reducers: {
    setRegion: (state, action: PayloadAction<string>) => {
      const code = action.payload;
      const country = state.regions.find((r) => r.code === code) ?? countries[code];
      if (!country) return;

      state.code = code;
      state.selected = code;
      state.name = country.name;
      state.currencyCode = country.currencyCode;
      state.currencySymbol = country.currencySymbol;
      state.vatRate = country.vatRate;

      try {
        localStorage.setItem('cc_region', code);
      } catch {
        // Storage blocked.
      }
    },

    setRegionCode: (state, action: PayloadAction<string>) => {
      regionSlice.caseReducers.setRegion(state, action);
    },

    setRegionDetails: (state, action: PayloadAction<RegionDetails>) => {
      const region = action.payload;
      if (
        !isValidRegionCode(region.code) ||
        !region.name.trim() ||
        !region.currencyCode.trim() ||
        !region.currencySymbol.trim() ||
        !Number.isFinite(region.vatRate) ||
        region.vatRate < 0
      ) {
        return;
      }

      state.code = region.code;
      state.selected = region.code;
      state.name = region.name;
      state.currencyCode = region.currencyCode;
      state.currencySymbol = region.currencySymbol;
      state.vatRate = region.vatRate;

      try {
        localStorage.setItem('cc_region', region.code);
      } catch {
        // Storage blocked.
      }
    },

    setRegions: (state, action: PayloadAction<Region[]>) => {
      if (!Array.isArray(action.payload) || action.payload.length === 0) return;
      state.regions = action.payload;
      const active = action.payload.find((r) => r.code === state.code);
      if (active) {
        state.name = active.name;
        state.currencyCode = active.currencyCode;
        state.currencySymbol = active.currencySymbol;
        state.vatRate = active.vatRate;
      }
    },
  },
});

export const {
  setRegion,
  setRegionCode,
  setRegionDetails,
  setRegions,
} = regionSlice.actions;

export default regionSlice.reducer;
