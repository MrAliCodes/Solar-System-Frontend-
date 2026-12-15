import { TestBed } from '@angular/core/testing';
import { SolarSystemApi } from './solar-system-api';

describe('SolarSystemApi', () => {
  let service: SolarSystemApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SolarSystemApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
