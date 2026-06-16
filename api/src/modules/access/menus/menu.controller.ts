import { Controller, Get } from '@nestjs/common';
import type { MenuItem } from '@saas-forge/contracts/menu';
import { MenuService } from './menu.service';

@Controller('access')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Get('menus')
  async getMenus(): Promise<MenuItem[]> {
    return this.menuService.queryMenus();
  }
}
