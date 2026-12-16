import type { Project } from './types';
import { stockStreaming } from './stock-streaming';
import { backendTwitterApi } from './backend-twitter-api';

export const PROJECTS: Project[] = [stockStreaming, backendTwitterApi];

export type { Project, AnatomyLayer } from './types';
