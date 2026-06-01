import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { AuthPayload } from "./auth.models";
import { LoginInput, RegisterInput } from "./auth.inputs";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async register(input: RegisterInput): Promise<AuthPayload> {
    const existing = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() }
    });

    if (existing) {
      throw new ConflictException("A user with that email already exists.");
    }

    const password = await bcrypt.hash(input.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        password
      }
    });

    return this.toAuthPayload(user);
  }

  async login(input: LoginInput): Promise<AuthPayload> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() }
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const isValid = await bcrypt.compare(input.password, user.password);
    if (!isValid) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return this.toAuthPayload(user);
  }

  private async toAuthPayload(user: { id: string; email: string; createdAt: Date; updatedAt: Date }): Promise<AuthPayload> {
    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email
    });

    return {
      token,
      user
    };
  }
}

