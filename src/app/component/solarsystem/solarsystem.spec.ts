import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Solarsystem } from './solarsystem';

describe('Solarsystem', () => {
  let component: Solarsystem;
  let fixture: ComponentFixture<Solarsystem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Solarsystem],
    }).compileComponents();

    fixture = TestBed.createComponent(Solarsystem);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
