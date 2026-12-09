import { Link, NavLink } from 'react-router-dom';

export const Layout = ({ children }: { children: React.ReactNode }) => (
  <div>
    <header style={{ background: 'linear-gradient(125deg,#173d5b,#1f6f8b)', color: '#fff', padding: '18px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <Link to="/" style={{ color: '#fff', fontWeight: 700, fontSize: '1.2rem' }}>Hospital Appointment System</Link>
        <nav style={{ display: 'flex', gap: '12px' }}>
          <NavLink to="/appointments" style={({ isActive }) => ({ color: '#fff', fontWeight: isActive ? 700 : 400, textDecoration: isActive ? 'underline' : 'none' })}>Appointments</NavLink>
          <NavLink to="/doctors" style={({ isActive }) => ({ color: '#fff', fontWeight: isActive ? 700 : 400, textDecoration: isActive ? 'underline' : 'none' })}>Doctors</NavLink>
          <NavLink to="/patients" style={({ isActive }) => ({ color: '#fff', fontWeight: isActive ? 700 : 400, textDecoration: isActive ? 'underline' : 'none' })}>Patients</NavLink>
        </nav>
      </div>
    </header>
    <main className="container">{children}</main>
  </div>
);