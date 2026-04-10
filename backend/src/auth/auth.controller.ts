import { Controller, Post, Body, Get, UseGuards, Request, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt.strategy';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) { return this.auth.login(dto.email, dto.password); }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Request() req: { user: JwtPayload }) {
    const u = req.user;
    return { id: u.id, email: u.email, name: u.name, role: u.role };
  }
}
