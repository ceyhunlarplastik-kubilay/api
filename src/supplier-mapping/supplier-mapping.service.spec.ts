import { Test, TestingModule } from '@nestjs/testing';
import { SupplierMappingService } from './supplier-mapping.service';

describe('SupplierMappingService', () => {
  let service: SupplierMappingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SupplierMappingService],
    }).compile();

    service = module.get<SupplierMappingService>(SupplierMappingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
