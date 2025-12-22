import { Test, TestingModule } from '@nestjs/testing';
import { SupplierMappingController } from './supplier-mapping.controller';
import { SupplierMappingService } from './supplier-mapping.service';

describe('SupplierMappingController', () => {
  let controller: SupplierMappingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SupplierMappingController],
      providers: [SupplierMappingService],
    }).compile();

    controller = module.get<SupplierMappingController>(SupplierMappingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
