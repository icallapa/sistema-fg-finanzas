import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Menu } from '../entities/menu.entity';
import { Role } from '../../roles/entities/role.entity';
import { User } from '../../users/entities/user.entity';
import { CreateMenuDto } from '../dtos/create-menu.dto';
import { UpdateMenuDto } from '../dtos/update-menu.dto';
import { AssignMenuRolesDto } from '../dtos/assign-menu-roles.dto';

import { SYSTEM_ROLES } from '../../../../common/constants/auth.constants';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    createMenuDto: CreateMenuDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Menu> {
    if (createMenuDto.parentId) {
      const parent = await this.menuRepository.findOne({
        where: { id: createMenuDto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Menú padre no encontrado');
      }
    }

    const menu = this.menuRepository.create({
      ...createMenuDto,
      createdBy: currentUserEmail || currentUserId || null,
    });

    return this.menuRepository.save(menu);
  }

  async findAll(): Promise<Menu[]> {
    return this.menuRepository.find({
      order: { order: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Menu> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['children', 'roles'],
    });

    if (!menu) {
      throw new NotFoundException(`Menú con ID "${id}" no encontrado`);
    }

    return menu;
  }

  async update(
    id: string,
    updateMenuDto: UpdateMenuDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Menu> {
    const menu = await this.findOne(id);

    if (updateMenuDto.parentId) {
      const parent = await this.menuRepository.findOne({
        where: { id: updateMenuDto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Menú padre no encontrado');
      }
    }

    Object.assign(menu, updateMenuDto);
    menu.updatedBy = currentUserEmail || currentUserId || null;

    return this.menuRepository.save(menu);
  }

  async remove(id: string, currentUserId?: string, currentUserEmail?: string): Promise<void> {
    const menu = await this.findOne(id);
    menu.deletedBy = currentUserEmail || currentUserId || null;
    await this.menuRepository.save(menu);
    await this.menuRepository.softDelete(id);
  }

  async assignRoles(
    id: string,
    assignMenuRolesDto: AssignMenuRolesDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Menu> {
    const menu = await this.findOne(id);

    const roles = await this.roleRepository.findBy({
      id: In(assignMenuRolesDto.roleIds),
    });

    if (roles.length !== assignMenuRolesDto.roleIds.length) {
      throw new NotFoundException('Uno o más roles no encontrados');
    }

    menu.roles = roles;
    menu.updatedBy = currentUserEmail || currentUserId || null;

    return this.menuRepository.save(menu);
  }

  async getMenusForUser(userId: string, activeRoleId?: string): Promise<Menu[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Filtrar roles según la selección activa si se proporciona
    let rolesToFilter = user.roles;
    if (activeRoleId) {
      rolesToFilter = user.roles.filter((r) => r.id === activeRoleId);
    }

    const isSuperAdmin = rolesToFilter.some((r) => r.name === SYSTEM_ROLES.SUPER_ADMIN);
    const roleIds = rolesToFilter.map((r) => r.id);

    // Obtener todos los menús con sus roles para filtrar en memoria eficientemente
    const allMenus = await this.menuRepository.find({
      relations: ['roles'],
      order: { order: 'ASC' },
    });

    if (isSuperAdmin) {
      return this.buildTree(allMenus);
    }

    if (roleIds.length === 0) return [];

    const visibleIds = new Set<string>();
    const menusMap = new Map<string, Menu>();
    allMenus.forEach((m) => menusMap.set(m.id, m));

    // Identificar qué menús tiene permitidos y asegurar que sus ancestros sean visibles
    allMenus.forEach((m) => {
      const isAssigned = m.roles.some((role) => roleIds.includes(role.id));

      if (isAssigned) {
        let current: Menu | undefined = m;
        while (current) {
          if (visibleIds.has(current.id)) break;
          visibleIds.add(current.id);
          current = current.parentId ? menusMap.get(current.parentId) : undefined;
        }
      }
    });

    const resultMenus = allMenus.filter((m) => visibleIds.has(m.id));
    return this.buildTree(resultMenus);
  }

  /**
   * Helper para construir estructura de árbol desde lista plana.
   */
  private buildTree(menus: Menu[]): Menu[] {
    const map = new Map<string, Menu>();
    const roots: Menu[] = [];

    // Inicializar mapa y asegurar que children esté vacío
    menus.forEach((m) => {
      m.children = [];
      map.set(m.id, m);
    });

    menus.forEach((m) => {
      const node = map.get(m.id);
      if (!node) return;

      if (m.parentId && map.has(m.parentId)) {
        const parent = map.get(m.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          // Si el padre no está (protección), lo ponemos en la raíz
          roots.push(node);
        }
      } else if (!m.parentId) {
        roots.push(node);
      }
    });

    return roots;
  }
}
