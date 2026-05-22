import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { LoginSchema } from '../schemas/validation';

const prisma = new PrismaClient();

export async function login(req: Request, res: Response) {
  try {
    // 1. Validate payload with Zod
    const parseResult = LoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const { email, password } = parseResult.data;

    // 2. Lookup the user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Avoid revealing if user exists or not for safety (SOLID/Security best practice)
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 3. Verify Bcrypt password hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 4. Issue standard JWT
    const jwtSecret = process.env.JWT_SECRET || 'zoho_recruit_candidate_form_jwt_secret_998877';
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      jwtSecret,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('[Auth Controller Error]:', error);
    return res.status(500).json({ error: 'An internal server error occurred during login.' });
  }
}
