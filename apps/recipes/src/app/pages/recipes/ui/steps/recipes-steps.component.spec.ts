import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecipesStepsComponent } from './recipes-steps.component';

describe('RecipesStepsComponent', () => {
  let component: RecipesStepsComponent;
  let fixture: ComponentFixture<RecipesStepsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecipesStepsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecipesStepsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
