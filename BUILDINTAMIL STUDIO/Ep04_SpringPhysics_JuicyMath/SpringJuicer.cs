using System;
using UnityEngine;

namespace BuildInTamilStudio.Math
{
    /// <summary>
    /// Frame-rate independent Second-Order Spring Integrator using Semi-Implicit Euler with 4ms substepping.
    /// Zero explosion even at 15-30 FPS spikes!
    /// </summary>
    [Serializable]
    public struct SpringFloat
    {
        [Tooltip("Controls snap speed (higher = stiffer/faster). Try 80 - 300.")]
        public float stiffness;

        [Tooltip("Damping ratio (zeta): <1 bouncy UI, =1 snappy recoil, >1 heavy sluggish.")]
        [Range(0.05f, 3.0f)]
        public float dampingRatio;

        public float Value { get; private set; }
        public float Velocity { get; private set; }

        public SpringFloat(float initialValue, float stiffness = 180f, float dampingRatio = 0.45f)
        {
            this.stiffness = stiffness;
            this.dampingRatio = dampingRatio;
            Value = initialValue;
            Velocity = 0f;
        }

        public void Nudge(float impulse) => Velocity += impulse;

        public float Step(float target, float deltaTime)
        {
            float c = 2f * dampingRatio * Mathf.Sqrt(Mathf.Max(0.001f, stiffness));
            float dt = Mathf.Min(deltaTime, 0.1f); // Clamp alt-tab hitches

            while (dt > 0f)
            {
                float h = Mathf.Min(dt, 0.004f); // 4ms substep keeps integration unconditionally smooth
                float accel = -stiffness * (Value - target) - c * Velocity;
                Velocity += accel * h; // 1. Velocity FIRST (Semi-Implicit Euler)
                Value += Velocity * h; // 2. Position SECOND
                dt -= h;
            }
            return Value;
        }
    }

    /// <summary>
    /// Attach to any UI Card, Weapon Pivot, or Player Mesh to drive elastic scale bounce cleanly.
    /// </summary>
    public class SpringJuicer : MonoBehaviour
    {
        [Header("Spring Tuning")]
        [SerializeField] private float stiffness = 220f;
        [SerializeField] private float dampingRatio = 0.38f;
        [SerializeField] private float hoverScale = 1.15f;

        private SpringFloat _scaleSpring;
        private float _targetScale = 1f;
        private Vector3 _baseScale;

        private void Awake()
        {
            _baseScale = transform.localScale;
            _scaleSpring = new SpringFloat(1f, stiffness, dampingRatio);
        }

        public void TriggerBounce(float impulse = 7f)
        {
            _scaleSpring.stiffness = stiffness;
            _scaleSpring.dampingRatio = dampingRatio;
            _scaleSpring.Nudge(impulse);
        }

        public void SetHovered(bool hovered)
        {
            _targetScale = hovered ? hoverScale : 1f;
        }

        private void Update()
        {
            _scaleSpring.stiffness = stiffness;
            _scaleSpring.dampingRatio = dampingRatio;
            float s = _scaleSpring.Step(_targetScale, Time.deltaTime);
            transform.localScale = _baseScale * s;
        }
    }
}
