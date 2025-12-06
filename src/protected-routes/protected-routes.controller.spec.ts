import { Test, TestingModule } from '@nestjs/testing';
import { ProtectedRoutesController } from './protected-routes.controller';

describe('ProtectedRoutesController', () => {
  let controller: ProtectedRoutesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProtectedRoutesController],
    }).compile();

    controller = module.get<ProtectedRoutesController>(ProtectedRoutesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
