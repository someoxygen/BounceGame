// src/app/game/nickname-dialog.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  selector: 'app-nickname-dialog',
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule
  ],
  template: `
  <h2 mat-dialog-title>Nickname</h2>
  <div mat-dialog-content>
    <mat-form-field appearance="outline" class="w-full">
      <mat-label>Takma ad</mat-label>
      <input matInput [formControl]="nick" maxlength="20" cdkFocusInitial>
      <mat-hint align="start">{{nick.value?.length || 0}} / 20</mat-hint>
      <mat-error *ngIf="nick.hasError('required')">Zorunlu</mat-error>
      <mat-error *ngIf="nick.hasError('minlength')">En az 2 karakter</mat-error>
    </mat-form-field>
  </div>
  <div mat-dialog-actions align="end">
    <button mat-button (click)="close()">Vazgeç</button>
    <button mat-flat-button color="primary" (click)="save()" [disabled]="nick.invalid">Kaydet</button>
  </div>
  `,
  styles:[`.w-full{width:100%}`]
})
export class NicknameDialogComponent {
  private ref = inject(MatDialogRef<NicknameDialogComponent>);
  nick = new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] });

  setInitial(val: string) { this.nick.setValue(val ?? ''); }

  close(){ this.ref.close(null); }
  save(){ this.ref.close((this.nick.value || '').trim()); }
}
