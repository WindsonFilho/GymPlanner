import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { motion } from 'framer-motion';
import gymBackground from './assets/gym-background-optional.jpg'; 
import './App.css';

function App() {
  const [diaSelecionado, setDiaSelecionado] = useState('Segunda');
  const [exercicio, setExercicio] = useState('');
  const [repeticoes, setRepeticoes] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [treinos, setTreinos] = useState([]);
  const [editId, setEditId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);


  const containerStyle = {
    backgroundImage: `linear-gradient(180deg, rgba(63, 62, 58, 0.8) , rgba(85, 80, 67, 0.8) ), url(${gymBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center center',
    backgroundAttachment: 'fixed',
    minHeight: '100vh',
    
  };

  const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  useEffect(() => {
    fetchTreinos();
  }, [diaSelecionado]);

  const fetchTreinos = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/treinos/${diaSelecionado}`);
      setTreinos(response.data);
    } catch (error) {
      console.error('Erro ao buscar treinos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const treino = { diaSemana: diaSelecionado, exercicio, repeticoes, observacoes };
    try {
      if (editId) {
        await axios.put(`http://localhost:8080/api/treinos/${editId}`, treino);
        setEditId(null);
      } else {
        await axios.post('http://localhost:8080/api/treinos', treino);
      }
      fetchTreinos();
      setExercicio('');
      setRepeticoes('');
      setObservacoes('');
    } catch (error) {
      console.error('Erro ao salvar treino:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (treino) => {
    setExercicio(treino.exercicio);
    setRepeticoes(treino.repeticoes);
    setObservacoes(treino.observacoes);
    setEditId(treino.id);
  };

  const handleDelete = async (id) => {
    setIsLoading(true);
    try {
      await axios.delete(`http://localhost:8080/api/treinos/${id}`);
      fetchTreinos();
    } catch (error) {
      console.error('Erro ao deletar treino:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={containerStyle}>
      <h1 className="text-center mb-4 text-primary">
        <i className="fas fa-dumbbell me-2"></i>GymPlanner
      </h1>
      <div className="row mb-4">
        <div className="col-md-6 mx-auto">
          <select
            className="form-select form-select-lg shadow-sm rounded-pill"
            value={diaSelecionado}
            onChange={(e) => setDiaSelecionado(e.target.value)}
          >
            {dias.map((dia) => (
              <option key={dia} value={dia}>
                {dia}
              </option>
            ))}
          </select>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-light rounded-start-pill">
                <i className="fas fa-running"></i>
              </span>
              <input
                type="text"
                className="form-control shadow-sm rounded-end-pill"
                placeholder="Exercício"
                value={exercicio}
                onChange={(e) => setExercicio(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="input-group">
              <span className="input-group-text bg-light rounded-start-pill">
                <i className="fas fa-redo"></i>
              </span>
              <input
                type="text"
                className="form-control shadow-sm rounded-end-pill"
                placeholder="Repetições (ex: 3x10)"
                value={repeticoes}
                onChange={(e) => setRepeticoes(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-light rounded-start-pill">
                <i className="fas fa-comment"></i>
              </span>
              <input
                type="text"
                className="form-control shadow-sm rounded-end-pill"
                placeholder="Observações"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-1">
            <button
              type="submit"
              className="btn btn-primary  shadow-sm rounded-pill"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              ) : (
                <i className="fas fa-save me-2"></i>
              )}
              {editId ? 'Atualizar' : 'Adicionar'}
            </button>
          </div>
        </div>
      </form>
      {isLoading ? (
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      ) : (
        <div className="row">
          {treinos.length === 0 ? (
            <div className="col-12 text-center text-muted">
              <p>{diaSelecionado === 'Domingo' ? 'Vá descansar rapaz' : `Nenhum treino cadastrado para ${diaSelecionado}.`}</p>
              
            </div>
          ) : (
            treinos.map((treino) => (
              <div key={treino.id} className="col-md-6 mb-3">
                <motion.div
                  className="card h-100 shadow-sm border-0 rounded-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="card-body">
                    <h5 className="card-title">
                      <i className="fas fa-dumbbell me-2 text-primary"></i>
                      {treino.exercicio}
                    </h5>
                    <p className="card-text">
                      <strong>Repetições:</strong> {treino.repeticoes}
                      <br />
                      <strong>Observações:</strong>{' '}
                      {treino.observacoes || 'Nenhuma'}
                    </p>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-warning btn-sm rounded-pill"
                        onClick={() => handleEdit(treino)}
                      >
                        <i className="fas fa-edit me-1"></i> Editar
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm rounded-pill"
                        onClick={() => handleDelete(treino.id)}
                      >
                        <i className="fas fa-trash me-1"></i> Deletar
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;