import { Flash } from "@/components/ui";
import { ubahPassword } from "@/app/actions/akun";

export default function UbahPassword({ searchParams }) {
  return (
    <>
      <div className="page-heading-desktop">
        <h1>Ubah Password</h1>
        <p className="sub">Gunakan password yang sulit ditebak, minimal 8 karakter.</p>
      </div>
      <Flash searchParams={searchParams} />
      <div className="card" style={{ maxWidth: 460 }}>
        <form action={ubahPassword} className="f">
          <label>Password lama
            <input type="password" name="lama" autoComplete="current-password" required />
          </label>
          <label>Password baru
            <input type="password" name="baru" autoComplete="new-password" minLength={8} required />
          </label>
          <label>Ulangi password baru
            <input type="password" name="konfirmasi" autoComplete="new-password" minLength={8} required />
          </label>
          <button className="btn" type="submit">Simpan password</button>
        </form>
      </div>
    </>
  );
}
