import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Class, Subclass, Species, Subspecies, ClassFeature, SpeciesFeature, Source, ClassOption,
  CharacterListing, CharacterRecord, Background, CharacterPayload, CharacterDetail
} from "../models/models"

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private baseUrl = environment.apiUrl;
  private apiUrl = `${this.baseUrl}/api`;
  private apiUrlHomebrew = `${this.baseUrl}/api/homebrew`;

  private http = inject(HttpClient)

  // #region player api methods

  postCharacter(payload: CharacterPayload) {
    return this.http.post<CharacterPayload>(`${this.apiUrl}/character`, payload);
  }

  deleteCharacter(row_id: number) {
    return this.http.delete<any>(`${this.apiUrl}/character/${row_id}`);
  }

  putCharacterData(data: any, row_id: number) {
    return this.http.put<any>(`${this.apiUrl}/character/data/${row_id}`, data);
  }
  

  putCharacterName(data: any, row_id: number) {
    return this.http.put<any>(`${this.apiUrl}/character/name/${row_id}`, data);
  }
  
  getClassOptions(option_id: string, level: number): Observable<ClassOption[]> {
    return this.http.get<ClassOption[]>(`${this.apiUrl}/class_options/${level}/${option_id}`);
  }  
  
  getBackgrounds(): Observable<Background[]> {
    return this.http.get<Background[]>(`${this.apiUrl}/background`);
  }
  
  getClasses(): Observable<Class[]> {
    return this.http.get<Class[]>(`${this.apiUrl}/class`);
  }
  
  getSources(): Observable<Source[]> {
    return this.http.get<Source[]>(`${this.apiUrl}/sources`);
  }
  
  getAllSubclasses(): Observable<Subclass[]> {
    return this.http.get<Subclass[]>(`${this.apiUrl}/subclass`);
  }

  getSpecies(): Observable<Species[]> {
    return this.http.get<Species[]>(`${this.apiUrl}/species`);
  }

  getAllSubspecies(): Observable<Subspecies[]> {
    return this.http.get<Subspecies[]>(`${this.apiUrl}/subspecies`);
  }

  getClassFeatures(class_row_id: number, level: number, subclass_row_id?: number): Observable<ClassFeature[]> {
    return this.http.get<ClassFeature[]>(`${this.apiUrl}/class_features/${class_row_id}/${subclass_row_id}/${level}`);
  }

  getClassData(class_row_id: number): Observable<Class> {
    return this.http.get<Class>(`${this.apiUrl}/class_data/${class_row_id}/`);
  }

  getSpeciesFeatures(species_row_id: number, subspecies_row_id?: number): Observable<SpeciesFeature[]> {
    return this.http.get<SpeciesFeature[]>(`${this.apiUrl}/species_features/${species_row_id}/${subspecies_row_id}`);
  }

  getCharacterListing(): Observable<CharacterListing[]> {
    return this.http.get<CharacterListing[]>(`${this.apiUrl}/character`);
  }

  getCharacterRecord(row_id: number): Observable<CharacterDetail> {
    return this.http.get<CharacterDetail>(`${this.apiUrl}/character/${row_id}`);
  }

  // #endregion

  // #region homebrewer api methods

  getHBClasses(): Observable<Class[]> {
    return this.http.get<Class[]>(`${this.apiUrlHomebrew}/class`);
  }





  getHBSubclasses(): Observable<Subclass[]> {
    return this.http.get<Subclass[]>(`${this.apiUrlHomebrew}/subclass`);
  }

  getOneHBSubclasses(row_id: number): Observable<Subclass> {
    return this.http.get<Subclass>(`${this.apiUrlHomebrew}/subclass/${row_id}`);
  }

  postHBSubclass(payload: any) {
    return this.http.post<any>(`${this.apiUrlHomebrew}/subclass`, payload);
  }

  putHBSubclass(data: any, row_id: number) {
    return this.http.put<any>(`${this.apiUrlHomebrew}/subclass/${row_id}`, data);
  }

  deleteHBSublcass(row_id: number) {
    return this.http.delete<any>(`${this.apiUrlHomebrew}/subclass/${row_id}`);
  }





  getHBClassFeatures(class_row_id: number, subclass_row_id: number): Observable<ClassFeature[]> {
    return this.http.get<ClassFeature[]>(`${this.apiUrlHomebrew}/class_features/${class_row_id}/${subclass_row_id}`);
  }

  putHBClassFeature(data: any, row_id: number) {
    return this.http.put<any>(`${this.apiUrlHomebrew}/class_feature/${row_id}`, data);
  }



  getHBSpecies(): Observable<Species[]> {
    return this.http.get<Species[]>(`${this.apiUrlHomebrew}/species`);
  }

  getHBSubspecies(): Observable<Subspecies[]> {
    return this.http.get<Subspecies[]>(`${this.apiUrlHomebrew}/subspecies`);
  }





  // #endregion

}
