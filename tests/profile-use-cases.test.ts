import {
  GetOrCreateChildProfile,
  UpdateChildProfile,
} from "../src/modules/child-profile/application/profile-use-cases";
import type {
  ChildProfile,
  ChildProfileRepository,
} from "../src/modules/child-profile/domain/child-profile";

jest.mock("expo-crypto", () => ({ randomUUID: () => "profile-test-id" }));

class InMemoryProfileRepository implements ChildProfileRepository {
  profile: ChildProfile | null = null;

  async create(profile: ChildProfile): Promise<void> {
    this.profile = profile;
  }

  async getCurrent(): Promise<ChildProfile | null> {
    return this.profile;
  }

  async update(profile: ChildProfile): Promise<void> {
    this.profile = profile;
  }

  async delete(): Promise<void> {
    this.profile = null;
  }
}

describe("casos de uso del perfil local", () => {
  it("crea un perfil genérico sin pedir datos personales", async () => {
    const repository = new InMemoryProfileRepository();
    const profile = await new GetOrCreateChildProfile(repository).execute();

    expect(profile.name).toBe("Explorador");
    expect(profile.birthDate).toBeNull();
    expect(profile.id).toBeTruthy();
  });

  it("actualiza el nombre y limita su longitud", async () => {
    const repository = new InMemoryProfileRepository();
    const profile = await new GetOrCreateChildProfile(repository).execute();
    const useCase = new UpdateChildProfile(repository);

    await expect(useCase.execute(profile, "Leo")).resolves.toMatchObject({
      name: "Leo",
    });
    await expect(useCase.execute(profile, "x".repeat(31))).rejects.toThrow(
      "30 caracteres o menos",
    );
  });
});
