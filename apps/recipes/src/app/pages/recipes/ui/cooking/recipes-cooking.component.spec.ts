import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecipesCookingComponent } from './recipes-cooking.component';

describe('RecipesStepsComponent', () => {
  let component: RecipesCookingComponent;
  let fixture: ComponentFixture<RecipesCookingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecipesCookingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecipesCookingComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
