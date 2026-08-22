export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'TaskFlow API',
    version: '1.0.0',
    description:
      'Multi-tenant project and task management backend with JWT authentication, RBAC, background jobs and PostgreSQL.',
  },
  servers: [{ url: 'http://localhost:3000' }],

  tags: [
    { name: 'Auth' },
    { name: 'Members' },
    { name: 'Projects' },
    { name: 'Tasks' },
    { name: 'Comments' },
    { name: 'Jobs' },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },

    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          code: { type: 'string' },
          details: { type: 'object' },
        },
      },

      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password', 'organizationName'],
        properties: {
          name: { type: 'string', example: 'TaskFlow Admin' },
          email: {
            type: 'string',
            format: 'email',
            example: 'admin@taskflow.com',
          },
          password: {
            type: 'string',
            format: 'password',
            minLength: 8,
            example: 'Admin@123456',
          },
          organizationName: {
            type: 'string',
            example: 'TaskFlow Org',
          },
        },
      },

      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'admin@taskflow.com',
          },
          password: {
            type: 'string',
            format: 'password',
            example: 'Admin@123456',
          },
        },
      },

      RefreshRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: {
            type: 'string',
            example: 'refresh-token',
          },
        },
      },

      LogoutRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: {
            type: 'string',
            example: 'refresh-token',
          },
        },
      },

      ProjectCreateRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: {
            type: 'string',
            example: 'TaskFlow Demo Project',
          },
          description: {
            type: 'string',
            example: 'Backend assignment demonstration project',
          },
        },
      },

      ProjectUpdateRequest: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            example: 'Updated Project Name',
          },
          description: {
            type: 'string',
            example: 'Updated project description',
          },
        },
      },

      TaskCreateRequest: {
        type: 'object',
        required: ['projectId', 'title'],
        properties: {
          projectId: {
            type: 'string',
            format: 'uuid',
          },
          title: {
            type: 'string',
            example: 'Implement authentication',
          },
          description: {
            type: 'string',
            example: 'Implement JWT authentication and RBAC',
          },
          status: {
            type: 'string',
            enum: ['todo', 'in_progress', 'review', 'done'],
            default: 'todo',
          },
          priority: {
            type: 'string',
            enum: ['low', 'medium', 'high', 'urgent'],
            default: 'medium',
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      TaskUpdateRequest: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
          },
          description: {
            type: 'string',
          },
          status: {
            type: 'string',
            enum: ['todo', 'in_progress', 'review', 'done'],
          },
          priority: {
            type: 'string',
            enum: ['low', 'medium', 'high', 'urgent'],
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      AssignmentRequest: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: {
            type: 'string',
            format: 'uuid',
          },
        },
      },

      Task: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          projectId: {
            type: 'string',
            format: 'uuid',
          },
          title: {
            type: 'string',
          },
          description: {
            type: 'string',
          },
          status: {
            type: 'string',
            enum: ['todo', 'in_progress', 'review', 'done'],
          },
          priority: {
            type: 'string',
            enum: ['low', 'medium', 'high', 'urgent'],
          },
          dueDate: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
    },
  },

  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register user and organization',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RegisterRequest',
              },
            },
          },
        },
        responses: {
          '201': { description: 'Created' },
          '409': { description: 'Email already exists' },
          '400': { description: 'Validation error' },
        },
      },
    },

    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/LoginRequest',
              },
            },
          },
        },
        responses: {
          '200': { description: 'Access and refresh tokens returned' },
          '401': { description: 'Invalid credentials' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },

    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RefreshRequest',
              },
            },
          },
        },
        responses: {
          '200': { description: 'New access and refresh tokens' },
          '401': { description: 'Invalid refresh token' },
        },
      },
    },

    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke refresh token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/LogoutRequest',
              },
            },
          },
        },
        responses: {
          '204': { description: 'Logged out' },
          '401': { description: 'Invalid refresh token' },
        },
      },
    },

    '/members': {
      get: {
        tags: ['Members'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Organization members' },
          '401': { description: 'Unauthorized' },
        },
      },

      post: {
        tags: ['Members'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['userId', 'role'],
                properties: {
                  userId: {
                    type: 'string',
                    format: 'uuid',
                  },
                  role: {
                    type: 'string',
                    enum: ['org_admin', 'member'],
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Member created' },
          '403': { description: 'Forbidden' },
        },
      },
    },

    '/projects': {
      get: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Projects' },
        },
      },

      post: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ProjectCreateRequest',
              },
            },
          },
        },
        responses: {
          '201': { description: 'Project created' },
          '400': { description: 'Validation error' },
        },
      },
    },

    '/projects/{id}': {
      get: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        responses: {
          '200': { description: 'Project' },
          '403': { description: 'Forbidden' },
          '404': { description: 'Project not found' },
        },
      },

      patch: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ProjectUpdateRequest',
              },
            },
          },
        },
        responses: {
          '200': { description: 'Updated' },
          '403': { description: 'Forbidden' },
        },
      },

      delete: {
        tags: ['Projects'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        responses: {
          '204': { description: 'Deleted' },
          '403': { description: 'Forbidden' },
        },
      },
    },

    '/tasks': {
      get: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['todo', 'in_progress', 'review', 'done'],
            },
          },
          {
            name: 'priority',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'urgent'],
            },
          },
          {
            name: 'assignee',
            in: 'query',
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
          {
            name: 'page',
            in: 'query',
            schema: {
              type: 'integer',
              default: 1,
            },
          },
          {
            name: 'limit',
            in: 'query',
            schema: {
              type: 'integer',
              default: 20,
            },
          },
        ],
        responses: {
          '200': { description: 'Paginated tasks' },
        },
      },

      post: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/TaskCreateRequest',
              },
            },
          },
        },
        responses: {
          '201': { description: 'Task created' },
          '400': { description: 'Validation error' },
        },
      },
    },

    '/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        responses: {
          '200': { description: 'Task' },
          '403': { description: 'Forbidden' },
          '404': { description: 'Task not found' },
        },
      },

      patch: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/TaskUpdateRequest',
              },
            },
          },
        },
        responses: {
          '200': { description: 'Updated' },
          '403': { description: 'Forbidden' },
        },
      },

      delete: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        responses: {
          '204': { description: 'Deleted' },
          '403': { description: 'Forbidden' },
        },
      },
    },

    '/tasks/{id}/assignments': {
      post: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/AssignmentRequest',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Assignment and async email job created',
          },
          '403': { description: 'Forbidden' },
        },
      },

      delete: {
        tags: ['Tasks'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
              format: 'uuid',
            },
          },
        ],
        responses: {
          '204': { description: 'Unassigned' },
          '403': { description: 'Forbidden' },
        },
      },
    },

    '/jobs/{id}': {
      get: {
        tags: ['Jobs'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: {
              type: 'string',
            },
          },
        ],
        responses: {
          '200': { description: 'Job status' },
          '404': { description: 'Job not found' },
        },
      },
    },
  },
};