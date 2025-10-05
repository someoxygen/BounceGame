import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NicknameDialog } from './nickname-dialog';

describe('NicknameDialog', () => {
  let component: NicknameDialog;
  let fixture: ComponentFixture<NicknameDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NicknameDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NicknameDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
