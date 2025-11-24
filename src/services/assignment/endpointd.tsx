/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpService } from "../index";

class AssignmentBaseService extends HttpService {
  private readonly prefix = "assignment";

  /**
   * POST /assignment/submit
   * Body: multipart/form-data  (file + body(JSON))
   */
  submitAssignment = (form: FormData): Promise<any> => {
    return this.post(`/${this.prefix}/submit`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  /**
   * GET /assignment/get
   */
  getAssignments = (): Promise<any> => {
    return this.get(`/${this.prefix}/get`, {});
  };

  /**
   * GET /assignment/:id
   */
  getAssignmentById = (id: string): Promise<any> => {
    return this.get(`/${this.prefix}/${id}`, {});
  };
}

export const assignmentBaseService = new AssignmentBaseService();
